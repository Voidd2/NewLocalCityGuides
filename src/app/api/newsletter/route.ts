import { allowRequest, cancelDelivery, newsletterInput, purgeNewsletter, requestSubscription } from "@/lib/newsletter";
import { deliveryConfig, mailerLiteConfig, newsletterBody, newsletterContext, unavailable } from "@/lib/newsletter-server";
import { sendConfirmation } from "@/lib/newsletter-provider";
import { privateJson } from "@/lib/private-response";

export async function POST(request: Request) {
  const body = await newsletterBody(request);
  if (body instanceof Response) return body;
  const parsed = newsletterInput.safeParse(body);
  if (!parsed.success) return privateJson({ error: "invalid_input" }, 400);
  const input = parsed.data;
  try {
    const { db, secret, local } = await newsletterContext(request);
    if (local && !input.email.endsWith(".invalid")) return privateJson({ error: "local_only" }, 400);
    const delivery = deliveryConfig(request);
    const external = !local && process.env.CWS_NEWSLETTER_SYNC === "mailerlite";
    if (!local && (!delivery || (external && !mailerLiteConfig()))) return unavailable();
    const client = request.headers.get("cf-connecting-ip") || "unknown";
    if (!await allowRequest(db, secret, client)) return privateJson({ error: "rate_limit" }, 429);
    await purgeNewsletter(db);
    const tokens = await requestSubscription(db, secret, input, external ? "mailerlite" : "local");
    // Match the production response for active, suppressed and already pending addresses.
    if (!tokens) return privateJson({ ok: true }, 202);
    const path = "/" + input.locale + "/privacy/newsletter#";
    const links = { confirm: path + "confirm=" + tokens.confirm, unsubscribe: path + "unsubscribe=" + tokens.unsubscribe };
    if (local) return privateJson({ ok: true, preview: links }, 202);
    if (!delivery || !await sendConfirmation(delivery, input, links).catch(() => false)) {
      await cancelDelivery(db, tokens.confirmHash);
      return unavailable();
    }
    return privateJson({ ok: true }, 202);
  } catch { return unavailable(); }
}
