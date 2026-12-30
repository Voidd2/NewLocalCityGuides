import { handleWebhook, validSignature } from "@/lib/newsletter-provider";
import { newsletterContext, unavailable } from "@/lib/newsletter-server";
import { privateJson } from "@/lib/private-response";

export async function POST(request: Request) {
  const key = process.env.MAILERLITE_WEBHOOK_SECRET;
  if (!key || process.env.NODE_ENV !== "production") return unavailable();
  if (Number(request.headers.get("content-length")) > 65536) return privateJson({ ok: false }, 413);
  const raw = await request.text().catch(() => "");
  if (raw.length > 65536 || !await validSignature(raw, request.headers.get("signature"), key)) {
    return privateJson({ ok: false }, 403);
  }
  try {
    const { db, secret } = await newsletterContext(request);
    const data = JSON.parse(raw);
    const events = Array.isArray(data) ? data : data?.events ?? [data];
    if (!Array.isArray(events) || !events.length || events.length > 100) return privateJson({ ok: false }, 400);
    const handled = await Promise.all(events.map(event => handleWebhook(db, secret, event)));
    return privateJson({ ok: handled.every(Boolean) }, handled.every(Boolean) ? 200 : 400);
  } catch { return unavailable(); }
}
