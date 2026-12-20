import { z } from "zod";
import { consentVersion, newsletterCopy, newsletterSources } from "./newsletter-copy";

type Statement = {
  bind(...params: (number | string)[]): Statement;
  run(): Promise<{ meta: { changes: number } }>;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
};
export type D1Database = { prepare(query: string): Statement; batch(statements: Statement[]): Promise<unknown> };

export const newsletterInput = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  locale: z.enum(["nl", "de", "en"]),
  source: z.enum(newsletterSources),
  version: z.literal(consentVersion),
  consent: z.literal(true),
  futureCities: z.boolean().default(false),
});

export const newsletterAction = z.strictObject({
  action: z.enum(["confirm", "unsubscribe"]),
  token: z.string().regex(/^[a-f0-9]{64}$/),
});
type Choice = z.infer<typeof newsletterInput>;
type Action = z.infer<typeof newsletterAction>;
export type Subscriber = {
  address_key: string; email: string | null; locale: Choice["locale"]; future_cities: number;
  sync_action: "join" | "remove" | null;
};

const hour = 3600000;
const day = 24 * hour;
const encoder = new TextEncoder();
function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (v) => v.toString(16).padStart(2, "0")).join("");
}
function token() {
  return hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
}
function digest(raw: string) {
  return crypto.subtle.digest("SHA-256", encoder.encode(raw)).then(hex);
}

export async function identity(secret: string, value: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

export async function purgeNewsletter(db: D1Database, now = Date.now()) {
  const expiry = new Date(now);
  expiry.setUTCFullYear(expiry.getUTCFullYear() - 5);
  await db.batch([
    db.prepare("DELETE FROM newsletter_rate WHERE expires_at <= ?").bind(now),
    db.prepare("DELETE FROM newsletter_subscriptions WHERE confirmed_at IS NULL AND withdrawn_at IS NULL AND requested_at <= ?").bind(now - day),
    db.prepare("DELETE FROM newsletter_subscriptions WHERE withdrawn_at <= ? AND sync_action IS NULL").bind(expiry.getTime()),
  ]);
}

// The bucket is unlinkable across hours. Cloudflare sets cf-connecting-ip at its edge.
export async function allowRequest(db: D1Database, secret: string, client: string, now = Date.now()) {
  const window = Math.floor(now / hour);
  const bucket = await identity(secret, "rate:" + window + ":" + client);
  const result = await db.prepare(`INSERT INTO newsletter_rate (bucket, requests, expires_at) VALUES (?, 1, ?)
    ON CONFLICT(bucket) DO UPDATE SET requests = requests + 1 WHERE requests < 8`)
    .bind(bucket, (window + 1) * hour).run();
  return result.meta.changes === 1;
}

// A pending row can be replaced only after expiry. Neither a forged signup nor a replay can
// change existing preferences, re-enable an opt-out or invalidate a valid confirmation.
export async function requestSubscription(
  db: D1Database, secret: string, input: Choice, provider: "local" | "mailerlite", now = Date.now(),
) {
  // Bind the optional topic to the token so the confirmation page can repeat the choice
  // without putting an address in its URL or looking up the subscriber on page load.
  const confirm = (input.futureCities ? "1" : "0") + token().slice(1);
  const unsubscribe = token();
  const confirmHash = await digest(confirm);
  const copy = newsletterCopy[input.locale];
  const address = await identity(secret, input.email);
  const statement = db.prepare(`INSERT INTO newsletter_subscriptions
    (address_key, email, locale, future_cities, source, consent_version, consent_text, requested_at,
     confirm_hash, unsubscribe_hash, provider)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(address_key) DO NOTHING`)
    .bind(address, input.email, input.locale, Number(input.futureCities), input.source, consentVersion,
      copy.consent + (input.futureCities ? " " + copy.future : ""), now, confirmHash, await digest(unsubscribe), provider);
  const result = await statement.run();
  return result.meta.changes === 1 ? { confirm, unsubscribe, confirmHash } : null;
}

export async function cancelDelivery(db: D1Database, confirmHash: string) {
  await db.prepare("DELETE FROM newsletter_subscriptions WHERE confirm_hash = ? AND confirmed_at IS NULL AND withdrawn_at IS NULL")
    .bind(confirmHash).run();
}

const fields = "address_key, email, locale, future_cities, sync_action";
export async function applyAction(db: D1Database, action: Action, now = Date.now()) {
  const hash = await digest(action.token);
  if (action.action === "confirm") {
    return db.prepare(`UPDATE newsletter_subscriptions SET
      confirmed_at = ?, confirm_hash = NULL, sync_action = CASE WHEN provider = 'mailerlite' THEN 'join' END
      WHERE confirm_hash = ? AND withdrawn_at IS NULL AND confirmed_at IS NULL AND requested_at > ?
      RETURNING ${fields}`).bind(now, hash, now - day).first<Subscriber>();
  }
  return withdraw(db, "unsubscribe_hash", hash, now);
}

// Suppress immediately, even when the external subscription service is unavailable.
export async function withdraw(db: D1Database, match: "unsubscribe_hash" | "address_key", hash: string, now = Date.now()) {
  return db.prepare(`UPDATE newsletter_subscriptions SET
    withdrawn_at = COALESCE(withdrawn_at, ?), confirm_hash = NULL,
    email = CASE WHEN provider = 'mailerlite' AND confirmed_at IS NOT NULL THEN email END,
    sync_action = CASE WHEN provider = 'mailerlite' AND confirmed_at IS NOT NULL AND email IS NOT NULL THEN 'remove' END
    WHERE ${match} = ? RETURNING ${fields}`).bind(now, hash).first<Subscriber>();
}

export async function suppressRemote(db: D1Database, key: string, now = Date.now()) {
  await db.prepare(`UPDATE newsletter_subscriptions SET withdrawn_at = COALESCE(withdrawn_at, ?),
    email = NULL, confirm_hash = NULL, sync_action = NULL WHERE address_key = ? AND provider = 'mailerlite'`)
    .bind(now, key).run();
}
