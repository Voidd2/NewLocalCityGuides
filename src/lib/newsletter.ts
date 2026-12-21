import { z } from "zod";
import { consentVersion, newsletterCopy, newsletterSources } from "./newsletter-copy";

type Statement = {
  bind(...params: (number | string)[]): Statement;
  run(): Promise<{ meta: { changes: number } }>;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
};
export type D1Database = { prepare(query: string): Statement; batch(statements: Statement[]): Promise<unknown> };

const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const website = z.string().max(512).default("");
export const newsletterInput = z.strictObject({
  email,
  website,
  locale: z.enum(["nl", "de", "en"]),
  source: z.enum(newsletterSources),
  version: z.literal(consentVersion),
  consent: z.literal(true),
});

// Account consent binds to the active session. Only a public form can supply an email.
export const newsletterRequest = z.discriminatedUnion("source", [
  newsletterInput.extend({ source: newsletterInput.shape.source.exclude(["account"]) }),
  newsletterInput.omit({ email: true, website: true }).extend({
    source: z.literal("account"), owner: z.string().min(1).max(128),
  }),
]);
export type NewsletterRequest = z.infer<typeof newsletterRequest>;

export const newsletterAction = z.union([
  z.strictObject({ action: z.literal("unsubscribe"), token: z.string().regex(/^[a-f0-9]{64}$/) }),
  z.strictObject({ action: z.literal("unsubscribe"), email, website }),
]);
type Choice = z.infer<typeof newsletterInput>;
type Action = z.infer<typeof newsletterAction>;
export type Subscriber = {
  address_key: string; email: string | null; locale: Choice["locale"];
  sync_action: "join" | "remove" | null;
};

const hour = 3600000;
const day = 24 * hour;
const encoder = new TextEncoder();
function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (v) => v.toString(16).padStart(2, "0")).join("");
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

export function dailyLimit(value?: string) {
  if (!value) return 0;
  if (!/^[1-9]\d{0,8}$/.test(value)) throw new Error("invalid_daily_limit");
  return Number(value);
}

const fields = "address_key, email, locale, sync_action";
// Only an explicit submission on the new form may replace a pending legacy request.
// The historical confirmed_at column now marks acceptance, not proof of mailbox ownership.
// Check the daily cap and write in the same statement so concurrent requests cannot exceed it.
export async function requestSubscription(
  db: D1Database, secret: string, input: Choice, provider: "local" | "mailerlite", now = Date.now(), limit = 0,
) {
  const copy = newsletterCopy[input.locale];
  const address = await identity(secret, input.email);
  const unsubscribe = await identity(secret, "unsubscribe:" + address + ":" + now);
  const start = Math.floor(now / day) * day;
  const count = "SELECT COUNT(*) AS n FROM newsletter_subscriptions WHERE requested_at >= ? AND requested_at < ? AND confirmed_at IS NOT NULL";
  // future_cities recorded a separate choice on older forms only. The new
  // newsletter covers all CityWalkStories offers under one versioned consent.
  const member = await db.prepare(`INSERT INTO newsletter_subscriptions
    (address_key, email, locale, future_cities, source, consent_version, consent_text, requested_at, confirmed_at,
     unsubscribe_hash, provider, sync_action)
    SELECT ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, CASE WHEN ? = 'mailerlite' THEN 'join' END
    WHERE ? = 0 OR (${count}) < ?
    ON CONFLICT(address_key) DO UPDATE SET
      locale = excluded.locale, future_cities = excluded.future_cities, source = excluded.source,
      consent_version = excluded.consent_version, consent_text = excluded.consent_text,
      requested_at = excluded.requested_at, confirmed_at = excluded.confirmed_at, confirm_hash = NULL,
      provider = excluded.provider, sync_action = excluded.sync_action
    WHERE confirmed_at IS NULL AND withdrawn_at IS NULL AND consent_version = 'cws-leiden-1'
    RETURNING ${fields}`)
    .bind(address, input.email, input.locale, input.source, consentVersion,
      copy.consent, now, now, await digest(unsubscribe), provider,
      provider, limit, start, start + day, limit).first<Subscriber>();
  const full = !member && limit > 0 && ((await db.prepare(count).bind(start, start + day).first<{ n: number }>())?.n ?? 0) >= limit;
  return { member, full };
}

export async function applyAction(db: D1Database, secret: string, action: Action, now = Date.now()) {
  return "token" in action
    ? withdraw(db, "unsubscribe_hash", await digest(action.token), now)
    : withdraw(db, "address_key", await identity(secret, action.email), now);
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
