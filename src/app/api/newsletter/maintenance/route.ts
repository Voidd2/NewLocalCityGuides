import { z } from "zod";
import { consentVersion } from "@/lib/newsletter-copy";
import { identity, purgeNewsletter, withdraw, type Subscriber } from "@/lib/newsletter";
import { syncMember } from "@/lib/newsletter-provider";
import { mailerLiteConfig, mailerLiteSignupsEnabled, newsletterContext, unavailable } from "@/lib/newsletter-server";
import { privateJson } from "@/lib/private-response";

export async function POST(request: Request) {
  const key = process.env.CWS_NEWSLETTER_MAINTENANCE_SECRET;
  if (!key || key.length < 32 || request.headers.get("authorization") !== "Bearer " + key) {
    return privateJson({ error: "forbidden" }, 403);
  }
  try {
    const { db, secret } = await newsletterContext(request);
    const raw = await request.text();
    if (raw.length) {
      if (raw.length > 1024) return privateJson({ error: "too_large" }, 413);
      const requestData = z.strictObject({ unsubscribe: z.string().trim().toLowerCase().max(254).pipe(z.email()) })
        .safeParse(JSON.parse(raw));
      if (!requestData.success) return privateJson({ error: "invalid_input" }, 400);
      const entry = await withdraw(db, "address_key", await identity(secret, requestData.data.unsubscribe));
      const pending = entry ? !await syncMember(db, entry, mailerLiteConfig()) : false;
      return privateJson({ pending }, pending ? 202 : 200);
    }
    await purgeNewsletter(db);
    const batch = await db.prepare(`SELECT address_key, email, locale, sync_action
      FROM newsletter_subscriptions WHERE sync_action = 'remove'
        OR (? = 1 AND sync_action = 'join' AND consent_version = ? AND confirmed_at IS NOT NULL AND withdrawn_at IS NULL)
      ORDER BY withdrawn_at IS NOT NULL DESC, requested_at LIMIT 5`).bind(Number(mailerLiteSignupsEnabled()), consentVersion).all<Subscriber>();
    const config = mailerLiteConfig();
    await Promise.all(batch.results.map(entry => syncMember(db, entry, config)));
    const queue = await db.prepare(`SELECT
      COUNT(*) FILTER (WHERE sync_action = 'remove' OR (sync_action = 'join' AND consent_version = ?)) AS remaining,
      COUNT(*) FILTER (WHERE sync_action = 'join' AND consent_version <> ?) AS legacy
      FROM newsletter_subscriptions WHERE sync_action IS NOT NULL`)
      .bind(consentVersion, consentVersion).first<{ remaining: number; legacy: number }>();
    return privateJson({ remaining: queue?.remaining, legacy: queue?.legacy });
  } catch { return unavailable(); }
}
