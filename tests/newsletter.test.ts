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
