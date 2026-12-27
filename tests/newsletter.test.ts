import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash, createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  allowRequest, applyAction, dailyLimit, identity, newsletterAction, newsletterInput, purgeNewsletter,
  requestSubscription, type D1Database,
} from "../src/lib/newsletter";
import { handleWebhook, syncMember, validSignature } from "../src/lib/newsletter-provider";
import { consentVersion, newsletterCopy } from "../src/lib/newsletter-copy";
import { POST as subscribe } from "../src/app/api/newsletter/route";
import { POST as manage } from "../src/app/api/newsletter/manage/route";
import { POST as register } from "../src/app/api/session/register/route";
import { registerNewsletter } from "../src/components/dashboard/registration-newsletter";

const session = vi.hoisted(() => ({ token: "" }));
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: vi.fn() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => ({ value: session.token }),
    set: ({ value }: { value: string }) => { session.token = value; },
  }),
}));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: { CWS_AUTH_DB: db } }),
}));
vi.mock("@/lib/private-response", () => import("../src/lib/private-response"));
vi.mock("@/lib/session-server", () => import("../src/lib/session-server"));
vi.mock("@/lib/newsletter", () => import("../src/lib/newsletter"));
vi.mock("@/lib/newsletter-server", () => import("../src/lib/newsletter-server"));
vi.mock("@/lib/newsletter-provider", () => import("../src/lib/newsletter-provider"));
vi.mock("@/lib/newsletter-copy", () => import("../src/lib/newsletter-copy"));

const secret = "local-test-secret";
const email = "test@mail.invalid";
const choice = newsletterInput.parse({ email, source: "footer", consent: true, locale: "nl", version: consentVersion });
const provider = { key: "test", groups: { nl: "100", en: "200", de: "300" } };
let sql: DatabaseSync;
let db: D1Database;
const row = () => sql.prepare("SELECT * FROM newsletter_subscriptions").get();
beforeEach(() => {
  sql = new DatabaseSync(":memory:");
  sql.exec(readFileSync("scripts/newsletter.sql", "utf8"));
  db = {
    prepare(query) {
      const prepared = sql.prepare(query);
      let params: (number|string)[] = [];
      return {
        bind(...input) { params = input; return this; },
        async run() { return { meta: { changes: Number(prepared.run(...params).changes) } }; },
        async first<T>() { return prepared.get(...params) as T ?? null; },
        async all<T>() { return { results: prepared.all(...params) as T[] }; },
      };
    },
    batch: (statements) => Promise.all(statements.map(s => s.run())),
  };
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("No external requests in tests")));
});
afterEach(() => { sql.close(); vi.unstubAllGlobals(); });
const unsubscribe = (now?: number) => applyAction(db, secret, {action:"unsubscribe", email, website:""}, now);
const remote = async () => (await requestSubscription(db, secret, choice, "mailerlite")).member!;

describe("registration and public newsletter endpoints", () => {
  const origin = "https://local.test";
  const address = "visitor@example.test";
  const account = { source: "account", locale: "de", version: consentVersion, consent: true };
  const request = (body: unknown, path = "/api/newsletter") => new Request(origin + path, {
    method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify(body),
  });

  beforeEach(() => {
    session.token = "";
    sql.exec(readFileSync("scripts/local-guide.sql", "utf8"));
    sql.exec(readFileSync("scripts/account-language.sql", "utf8"));
    sql.exec(readFileSync("scripts/auth-attempts.sql", "utf8"));
    vi.stubEnv("CWS_NEWSLETTER_ENABLED", "1");
    vi.stubEnv("CWS_NEWSLETTER_SYNC", "local");
    vi.stubEnv("CWS_NEWSLETTER_ORIGIN", origin);
    vi.stubEnv("CWS_NEWSLETTER_SECRET", "test-only-" + crypto.randomUUID());
    vi.stubEnv("CWS_NEWSLETTER_DAILY_LIMIT", "");
  });
  afterEach(() => vi.unstubAllEnvs());

  async function createAccount(email = address) {
    const data = { email, name: "Visitor", language: "nl", password: crypto.randomUUID() };
    const response = await register(request(data, "/api/session/register"));
    expect(response.status).toBe(201);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    const body = await response.json();
    expect(body).toEqual({ user: {
      id: expect.any(String), email, name: data.name, city: "leiden", hasPaid: false, progressEnabled: expect.any(Boolean), language: "nl",
    } });
    expect(session.token).toBeTruthy();
    return body.user.id as string;
  }

  it("uses the current session address and never sends registration credentials with consent", async () => {
    const owner = await createAccount();
    expect(row()).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
    vi.mocked(fetch).mockImplementationOnce(async (url, options) => {
      expect(url).toBe("/api/newsletter");
      expect(options?.credentials).toBe("same-origin");
      expect(JSON.parse(String(options?.body))).toEqual({ ...account, owner });
      const req = new Request(origin + url, options);
      req.headers.set("origin", origin);
      const reply = await subscribe(req);
      expect(reply.status).toBe(202);
      expect(reply.headers.get("cache-control")).toBe("private, no-store");
      expect(await reply.clone().json()).toEqual({ ok: true });
      return reply;
    });
    expect(await registerNewsletter("register", owner, true, "de")).toBe("accepted");
    expect(fetch).toHaveBeenCalledOnce();
    expect(row()).toMatchObject({
      email: address, locale: "de", source: "account", consent_version: consentVersion,
      consent_text: newsletterCopy.de.consent, confirmed_at: expect.any(Number), sync_action: null,
    });
    expect(JSON.stringify(row())).not.toContain(owner);
  });

  it("rejects account consent after sign-out, expiration or an account switch", async () => {
    const owner = await createAccount();
    const submit = () => subscribe(request({ ...account, owner }));
    session.token = "";
    expect((await submit()).status).toBe(401);
    await createAccount("another@example.test");
    expect((await submit()).status).toBe(403);
    sql.exec("UPDATE sessions SET expires_at = 0");
    expect((await submit()).status).toBe(401);
    expect(row()).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("rejects account requests with a client email, missing proof, stale consent or a foreign origin", async () => {
    const owner = await createAccount();
    for (const bad of [{ email: address }, { email: "other@example.test" }, { owner: undefined },
      { consent: false }, { consent: undefined }, { version: "old" }, { password: "unwanted" }]) {
      expect((await subscribe(request({ ...account, owner, ...bad }))).status).toBe(400);
    }
    const req = request({ ...account, owner });
    req.headers.delete("origin");
    expect((await subscribe(req)).status).toBe(403);
    req.headers.set("origin", "https://other.test");
    expect((await subscribe(req)).status).toBe(403);
    expect(row()).toBeUndefined();
  });

  it("preserves public consent and an earlier unsubscribe through account creation", async () => {
    const form = { ...choice, source: "home", email: address };
    expect((await subscribe(request(form))).status).toBe(202);
    expect(row()).toMatchObject({ email: address, source: "home" });
    const removal = request({ action: "unsubscribe", email: address }, "/api/newsletter/manage");
    expect((await manage(removal)).status).toBe(200);
    const withdrawn = row();
    expect(withdrawn).toMatchObject({ email: null, withdrawn_at: expect.any(Number) });
    const owner = await createAccount();
    expect((await subscribe(request({ ...account, owner }))).status).toBe(202);
    expect(row()).toEqual(withdrawn);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shares rate limits with public signups", async () => {
    const owner = await createAccount();
    for (let i = 0; i < 8; i++) {
      expect((await subscribe(request({ ...choice, email: address }))).status).toBe(202);
    }
    expect((await subscribe(request({ ...account, owner }))).status).toBe(429);
  });

  it.each([subscribe, manage])("bounds newsletter request streams by UTF-8 bytes", async (handler) => {
    const cancel = vi.fn();
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('"' + "é".repeat(1023)));
        controller.enqueue(new TextEncoder().encode('x"'));
      },
      cancel,
    });
    const init = { method: "POST", headers: { origin, "content-type": "application/json" }, duplex: "half", body };
    const response = await handler(new Request(origin + "/api/newsletter", init));
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: "too_large" });
    expect(cancel).toHaveBeenCalledOnce();
  });
});

async function legacyPending() {
  const priorToken = "1".repeat(64);
  const oldLinkHash = createHash("sha256").update(priorToken).digest("hex");
  sql.prepare(`INSERT INTO newsletter_subscriptions
    (address_key, email, locale, future_cities, source, consent_version, consent_text, requested_at,
     confirm_hash, unsubscribe_hash, provider)
    VALUES (?, ?, 'en', 1, 'home', 'cws-leiden-1', 'legacy', 5, 'previous', ?, 'local')`)
    .run(await identity(secret, email), email, oldLinkHash);
  return priorToken;
}

describe("newsletter permissions", () => {
  it("requires explicit consent, supported source, language and current text", () => {
    for (const bad of [{ email: "wrong" }, { consent: 1 }, { consent: false }, { consent: undefined },
      { version: "old" }, { locale: "fr" }, { source: "unknown" }, { city: "Madrid" }, { futureCities: true }, { futureCities: false }, { version: "cws-leiden-single-2" }]) {
      expect(newsletterInput.safeParse({ ...choice, ...bad }).success).toBe(false);
    }
    expect(choice).not.toHaveProperty("futureCities");
  });

  it("activates only on explicit form submission, without a verification token or mail", async () => {
    const initial = await requestSubscription(db, secret, choice, "local", 1);
    expect(initial.member?.email).toBe(email);
    expect(row()).toMatchObject({ email, requested_at: 1, city: "Leiden", locale: "nl", source: "footer",
      confirmed_at: 1, confirm_hash: null, sync_action: null, future_cities: 0,
      consent_version: "cws-marketing-3", consent_text: newsletterCopy.nl.consent });
    expect((await requestSubscription(db, secret, choice, "local", 2)).member).toBeNull();
    expect(row().future_cities).toBe(0);
    await unsubscribe(6);
    await unsubscribe(7);
    expect(row()).toMatchObject({ email: null, withdrawn_at: 6, confirmed_at: 1, confirm_hash: null });
    expect((await requestSubscription(db, secret, choice, "local", 8)).member).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([0, 1])("preserves an existing Leiden subscription and its cities choice %s", async (cities) => {
    const member = await remote();
    sql.prepare(`UPDATE newsletter_subscriptions SET consent_version = 'cws-leiden-single-2',
      consent_text = 'Leiden', future_cities = ?`).run(cities);
    const previous = row();
    expect((await requestSubscription(db, secret, choice, "mailerlite")).member).toBeNull();
    expect(row()).toEqual(previous);
    expect(await syncMember(db, member, provider)).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
    const removed = await unsubscribe();
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, {status:404}));
    expect(await syncMember(db, removed!, provider)).toBe(true);
    expect(row().withdrawn_at).toBeTruthy();
  });

  it("never activates old pending requests, including on schema rerun or old confirmation links", async () => {
    await legacyPending();
    sql.exec(readFileSync("scripts/newsletter.sql", "utf8"));
    expect(newsletterAction.safeParse({ action:"confirm", token:"a".repeat(64) }).success).toBe(false);
    expect(newsletterInput.safeParse({ ...choice, version:"cws-leiden-1" }).success).toBe(false);
    await purgeNewsletter(db, 100);
    expect(row().confirmed_at).toBeNull();
    expect(row().sync_action).toBeNull();
    await purgeNewsletter(db, 86400100);
    expect(row()).toBeUndefined();
  });

  it("accepts a fresh choice over a legacy pending record and still honors the old unsubscribe link", async () => {
    const token = await legacyPending();
    const update = await requestSubscription(db, secret, choice, "local", 200);
    expect(update.member?.locale).toBe("nl");
    expect(row()).toMatchObject({confirmed_at:200, requested_at:200, consent_version:consentVersion,
      source:"footer", future_cities:0, confirm_hash:null});
    await applyAction(db, secret, { action:"unsubscribe", token }, 210);
    expect(row().withdrawn_at).toBe(210);
    expect((await requestSubscription(db, secret, choice, "local", 220)).member).toBeNull();
  });

  it("enforces the optional UTC signup cap including withdrawn contacts, without blocking unsubscribe", async () => {
    expect(dailyLimit(undefined)).toBe(0);
    for (const val of ["-1", "3.4", "lots", "0"]) expect(() => dailyLimit(val)).toThrow();
    const capped = (address:string, now:number) => requestSubscription(db,secret,{...choice,email:address},"local",now,dailyLimit("1"));
    const results = await Promise.all([capped(email, 10), capped("other@mail.invalid", 10)]);
    expect(results.filter(result=>result.full)).toHaveLength(1);
    expect(sql.prepare("SELECT COUNT(*) AS n FROM newsletter_subscriptions").get()?.n).toBe(1);
    const first = row().email;
    await applyAction(db, secret, {action:"unsubscribe",email:first,website:""}, 100);
    expect(row().withdrawn_at).toBe(100);
    expect((await capped("third@mail.invalid", 86399999)).full).toBe(true);
    expect((await capped("third@mail.invalid", 86400000)).member?.email).toBe("third@mail.invalid");
  });

  it("throttles repeated requests without keeping the address of the connection", async () => {
    for (let i=0; i<8; i++) expect(await allowRequest(db, secret, "client", 1)).toBe(true);
    expect(await allowRequest(db, secret, "client", 1)).toBe(false);
    expect(await allowRequest(db, secret, "client", 3600001)).toBe(true);
    await purgeNewsletter(db, 3600001);
    const buckets = sql.prepare("SELECT bucket FROM newsletter_rate").all();
    expect(buckets).toHaveLength(1);
    expect(JSON.stringify(buckets)).not.toContain("client");
  });
});

describe("newsletter delivery with simulated providers", () => {
  it("synchronizes accepted forms and preserves a withdrawal through a provider outage", async () => {
    const entry = await remote();
    expect(fetch).not.toHaveBeenCalled();
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ data: { status: "active" } }));
    expect(await syncMember(db, entry, provider)).toBe(true);
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body))).toEqual({ email, groups: ["100"] });
    const removed = (await unsubscribe())!;
    expect(await syncMember(db, removed, provider)).toBe(false);
    expect(row().withdrawn_at).toBeTruthy();
    expect(row().sync_action).toBe("remove");
    expect((await requestSubscription(db, secret, choice, "mailerlite")).member).toBeNull();
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ data: { id: "22", status: "active" } }))
      .mockResolvedValueOnce(Response.json({ data: { status: "unsubscribed" } }));
    expect(await syncMember(db, removed, provider)).toBe(true);
    expect(row()).toMatchObject({ email: null, sync_action: null });
  });

  it("syncs one newsletter group for the chosen language", async () => {
    const item = (await requestSubscription(db, secret, { ...choice, locale: "de" }, "mailerlite"))!;
    const member = item.member!;
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ data: { status: "active" } }));
    expect(await syncMember(db, member, provider)).toBe(true);
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body))).toEqual({ email, groups: ["300"] });
  });

  it("rejects forged webhooks and keeps an upstream unsubscribe final", async () => {
    const entry = await remote();
    const event = { event: "subscriber.unsubscribed", email };
    const raw = JSON.stringify(event);
    const signature = createHmac("sha256", secret).update(raw).digest("hex");
    expect(await validSignature(raw, signature, secret)).toBe(true);
    expect(await validSignature(raw+" ", signature, secret)).toBe(false);
    expect(await validSignature(raw, null, secret)).toBe(false);
    await handleWebhook(db, secret, event);
    expect(row()).toMatchObject({ email: null, sync_action: null });
    expect(await syncMember(db, entry, provider)).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("refuses to override a remote suppression", async () => {
    const entry = await remote();
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({}, {status:422}))
      .mockResolvedValueOnce(Response.json({data:{status:"unsubscribed"}}));
    expect(await syncMember(db, entry, provider)).toBe(false);
    expect(row().withdrawn_at).toBeTruthy();
    expect(row().email).toBeNull();
  });
});
