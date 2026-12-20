import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  allowRequest, applyAction, cancelDelivery, newsletterInput, purgeNewsletter,
  requestSubscription, type D1Database, type Subscriber,
} from "../src/lib/newsletter";
import { handleWebhook, sendConfirmation, syncMember, validSignature } from "../src/lib/newsletter-provider";
import { consentVersion, newsletterCopy } from "../src/lib/newsletter-copy";

const secret = "local-test-secret";
const email = "test@mail.invalid";
const choice = newsletterInput.parse({ email, source: "footer", consent: true, locale: "nl", version: consentVersion });
const provider = { key: "test", groups: { nl: "100", en: "200", de: "300" }, future: { nl: "400", en: "500", de: "600" } };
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
const action = (action: "confirm" | "unsubscribe", token: string, now?: number) => applyAction(db, {action, token}, now);
const remote = async () => {
  const tokens = (await requestSubscription(db, secret, choice, "mailerlite"))!;
  return { tokens, entry: (await action("confirm", tokens.confirm))! };
};

describe("newsletter permissions", () => {
  it("requires explicit consent, supported source, language and current text", () => {
    for (const bad of [{ email: "wrong" }, { consent: 1 }, { consent: false }, { consent: undefined },
      { version: "old" }, { locale: "fr" }, { source: "unknown" }, { city: "Madrid" }, { futureCities: "yes" }]) {
      expect(newsletterInput.safeParse({ ...choice, ...bad }).success).toBe(false);
    }
    expect(choice.futureCities).toBe(false);
  });

  it("records the exact choices and never treats an address as proof of control", async () => {
    const initial = await requestSubscription(db, secret, { ...choice, futureCities: true }, "local", 1);
    expect(row()).toMatchObject({ email, requested_at: 1, city: "Leiden", locale: "nl", source: "footer",
      confirmed_at: null, future_cities: 1, consent_text: newsletterCopy.nl.consent + " " + newsletterCopy.nl.future });
    expect(JSON.stringify(row())).not.toContain(initial!.confirm);
    expect(await requestSubscription(db, secret, choice, "local", 2)).toBeNull();
    expect(await action("confirm", initial!.unsubscribe, 3)).toBeNull();
    expect(await action("confirm", initial!.confirm, 4)).toBeTruthy();
    expect(await action("confirm", initial!.confirm, 5)).toBeNull();
    await action("unsubscribe", initial!.unsubscribe, 6);
    await action("unsubscribe", initial!.unsubscribe, 7);
    expect(row()).toMatchObject({ email: null, withdrawn_at: 6, confirmed_at: 4, confirm_hash: null });
    expect(await requestSubscription(db, secret, choice, "local", 8)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("expires pending records and frees failed deliveries for retry", async () => {
    const first = (await requestSubscription(db, secret, choice, "local", 50))!;
    await cancelDelivery(db, first.confirmHash);
    expect(row()).toBeUndefined();
    const item = (await requestSubscription(db, secret, choice, "local", 100))!;
    expect(await action("confirm", item.confirm, 86400100)).toBeNull();
    await purgeNewsletter(db, 86400100);
    expect(row()).toBeUndefined();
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
  it("sends a single transactional message containing both choices and no audience API call", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ id: "fixture" }));
    expect(await sendConfirmation({ key: "test", from:"CWS", origin:"https://city.invalid" }, choice,
      { confirm: "/nl/#yes", unsubscribe: "/nl/#no" })).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, options] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    const { text } = JSON.parse(String(options?.body));
    expect(text).toContain("https://city.invalid/nl/#yes");
    expect(text).toContain("https://city.invalid/nl/#no");
    expect(text).not.toContain(newsletterCopy.nl.future);
  });

  it("synchronizes after confirmation and preserves a withdrawal through a provider outage", async () => {
    const { tokens, entry } = await remote();
    expect(fetch).not.toHaveBeenCalled();
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ data: { status: "active" } }));
    expect(await syncMember(db, entry, provider)).toBe(true);
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body))).toEqual({ email, groups: ["100"] });
    const removed = (await action("unsubscribe", tokens.unsubscribe))!;
    expect(await syncMember(db, removed, provider)).toBe(false);
    expect(row().withdrawn_at).toBeTruthy();
    expect(row().sync_action).toBe("remove");
    expect(await requestSubscription(db, secret, choice, "mailerlite")).toBeNull();
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ data: { id: "22", status: "active" } }))
      .mockResolvedValueOnce(Response.json({ data: { status: "unsubscribed" } }));
    expect(await syncMember(db, removed, provider)).toBe(true);
    expect(row()).toMatchObject({ email: null, sync_action: null });
  });

  it("only sends the extra group after separate consent in the matching language", async () => {
    const item = (await requestSubscription(db, secret, { ...choice, locale: "de", futureCities: true }, "mailerlite"))!;
    const member = (await action("confirm", item.confirm))!;
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ data: { status: "active" } }));
    expect(await syncMember(db, member, provider)).toBe(true);
    expect(JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body))).toEqual({ email, groups: ["300","600"] });
  });

  it("rejects forged webhooks and keeps an upstream unsubscribe final", async () => {
    const { entry } = await remote();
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
    const { entry } = await remote();
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({}, {status:422}))
      .mockResolvedValueOnce(Response.json({data:{status:"unsubscribed"}}));
    expect(await syncMember(db, entry as Subscriber, provider)).toBe(false);
    expect(row().withdrawn_at).toBeTruthy();
    expect(row().email).toBeNull();
  });
});
