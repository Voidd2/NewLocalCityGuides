import type { Locale } from "../i18n/config";
import { newsletterCopy } from "./newsletter-copy";
import { identity, suppressRemote, type D1Database, type Subscriber } from "./newsletter";

export type MailerLite = {
  key: string;
  groups: Record<Locale, string>;
  future?: Record<Locale, string>;
};
export type Delivery = { key: string; from: string; origin: string };

export async function sendConfirmation(
  delivery: Delivery,
  choice: { email: string; locale: Locale; futureCities: boolean },
  links: { confirm: string; unsubscribe: string },
) {
  const copy = newsletterCopy[choice.locale];
  const text = [
    copy.explain, copy.consent, choice.futureCities ? copy.future : "",
    copy.confirm, delivery.origin + links.confirm, copy.unsubscribe, delivery.origin + links.unsubscribe,
    "CityWalkStories · " + delivery.origin + "/" + choice.locale + "/privacy",
  ].filter(Boolean).join("\n\n");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + delivery.key, "Content-Type": "application/json" },
    body: JSON.stringify({ from: delivery.from, to: [choice.email], subject: copy.subject, text }),
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6000),
  });
  return response.ok;
}

async function remoteRequest(config: MailerLite, endpoint: string, method = "GET", data?: object) {
  return fetch("https://connect.mailerlite.com/api/subscribers" + endpoint, {
    method, headers: { Authorization: "Bearer " + config.key, "Content-Type": "application/json", Accept: "application/json" },
    body: data ? JSON.stringify(data) : undefined, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(4000),
  });
}

async function unsubscribe(config: MailerLite, email: string) {
  const found = await remoteRequest(config, "/" + encodeURIComponent(email));
  if (found.status === 404) return true;
  if (!found.ok) return false;
  const { data } = await found.json();
  if (!data || !/^\d+$/.test(data.id)) return false;
  if (["unsubscribed", "junk", "bounced"].includes(data.status)) return true;
  const response = await remoteRequest(config, "/" + data.id, "PUT", { status: "unsubscribed" });
  return response.ok && (await response.json()).data?.status === "unsubscribed";
}

// Only subscribe after local confirmation. Never send resubscribe=true or force status=active.
// Withdrawals win concurrent joins. Failed actions remain queued for the maintenance task.
export async function syncMember(db: D1Database, entry: Subscriber, config?: MailerLite): Promise<boolean> {
  if (!entry.sync_action) return true;
  if (!config || !entry.email) return false;
  try {
    const current = await db.prepare("SELECT sync_action FROM newsletter_subscriptions WHERE address_key = ?")
      .bind(entry.address_key).first<{ sync_action: string | null }>();
    if (current?.sync_action !== entry.sync_action) return false;
    if (entry.sync_action === "remove") {
      if (!await unsubscribe(config, entry.email)) return false;
      await suppressRemote(db, entry.address_key);
      return true;
    }
    const groups = [config.groups[entry.locale]];
    if (entry.future_cities && config.future) groups.push(config.future[entry.locale]);
    const response = await remoteRequest(config, "", "POST", { email: entry.email, groups });
    if (response.status === 422) {
      const existing = await remoteRequest(config, "/" + encodeURIComponent(entry.email));
      if (existing.ok && ["unsubscribed", "bounced", "junk"].includes((await existing.json()).data?.status)) {
        await suppressRemote(db, entry.address_key);
      }
      return false;
    }
    if (!response.ok) return false;
    const { data } = await response.json();
    if (data?.status !== "active") return false;
    const saved = await db.prepare(`UPDATE newsletter_subscriptions SET sync_action = NULL
      WHERE address_key = ? AND withdrawn_at IS NULL AND sync_action = 'join'`).bind(entry.address_key).run();
    if (saved.meta.changes === 1) return true;
    const withdrawn = await db.prepare(`UPDATE newsletter_subscriptions SET email = ?, sync_action = 'remove'
      WHERE address_key = ? AND withdrawn_at IS NOT NULL`).bind(entry.email, entry.address_key).run();
    return withdrawn.meta.changes === 0 || await syncMember(db, { ...entry, sync_action: "remove" }, config);
  } catch { return false; }
}

export async function validSignature(raw: string, value: string | null, secret: string) {
  if (!value || !/^[0-9a-f]{64}$/i.test(value)) return false;
  const signature = Uint8Array.from(value.match(/../g)!, v => parseInt(v, 16));
  const encode = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encode.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, signature, encode.encode(raw));
}

export async function handleWebhook(db: D1Database, secret: string, event: unknown) {
  if (!event || typeof event !== "object") return false;
  const data = event as { email?: unknown; event?: unknown };
  if (typeof data.event !== "string" || typeof data.email !== "string" || data.email.length > 254) return false;
  if (["subscriber.unsubscribed", "subscriber.bounced", "subscriber.spam_reported", "subscriber.deleted"].includes(data.event)) {
    await suppressRemote(db, await identity(secret, data.email.trim().toLowerCase()));
  }
  return true;
}
