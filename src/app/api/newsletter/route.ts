import { after } from "next/server";
import { allowRequest, dailyLimit, newsletterInput, newsletterRequest, purgeNewsletter, requestSubscription, type NewsletterRequest } from "@/lib/newsletter";
import { mailerLiteConfig, mailerLiteSignupsEnabled, newsletterBody, newsletterContext, signupsEnabled, unavailable } from "@/lib/newsletter-server";
import { syncMember } from "@/lib/newsletter-provider";
import { privateJson } from "@/lib/private-response";
import { requireSession } from "@/lib/session-server";

async function subscriptionInput(form: NewsletterRequest) {
  if (form.source !== "account") return form;
  const user = await requireSession();
  if (user instanceof Response) return user;
  // The account may have changed in another tab since the visitor checked the box.
  const { owner, ...consent } = form;
  if (owner !== user.id) return privateJson({ error: "account_changed" }, 403);
  const input = newsletterInput.safeParse({ ...consent, email: user.email });
  return input.success ? input.data : privateJson({ error: "invalid_input" }, 400);
}

export async function POST(request: Request) {
  const body = await newsletterBody(request);
  if (body instanceof Response) return body;
  const parsed = newsletterRequest.safeParse(body);
  if (!parsed.success) return privateJson({ error: "invalid_input" }, 400);
  const form = parsed.data;
  if (form.source !== "account" && form.website) return privateJson({ ok: true }, 202);
  try {
    if (!signupsEnabled(request)) return unavailable();
    const { db, secret, local } = await newsletterContext(request);
    const client = request.headers.get("cf-connecting-ip") || "unknown";
    if (!await allowRequest(db, secret, "signup:" + client)) return privateJson({ error: "rate_limit" }, 429);
    const input = await subscriptionInput(form);
    if (input instanceof Response) return input;
    if (local && !input.email.endsWith(".invalid")) return privateJson({ error: "local_only" }, 400);
    if (!local && input.email.endsWith(".invalid")) return privateJson({ error: "invalid_input" }, 400);
    const external = mailerLiteSignupsEnabled();
    const config = external ? mailerLiteConfig() : undefined;
    if (external && !config) return unavailable();
    await purgeNewsletter(db);
    const { member, full } = await requestSubscription(db, secret, input, external ? "mailerlite" : "local",
      Date.now(), dailyLimit(process.env.CWS_NEWSLETTER_DAILY_LIMIT));
    if (full) return privateJson({ error: "rate_limit" }, 429);
    // Keep responses uniform for new, duplicate and previously suppressed addresses.
    if (member && config) after(async () => { await syncMember(db, member, config); });
    return privateJson({ ok: true }, 202);
  } catch { return unavailable(); }
}
