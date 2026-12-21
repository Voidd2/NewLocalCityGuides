import type { Locale } from "@/i18n/config";
import { consentVersion } from "@/lib/newsletter-copy";

export async function registerNewsletter(
  mode: "login" | "register",
  owner: string | undefined,
  consent: boolean,
  locale: Locale,
) {
  if (mode !== "register" || !owner || !consent) return "skipped";

  try {
    const response = await fetch("/api/newsletter", {
      method: "POST",
      credentials: "same-origin",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ owner, consent, locale, source: "account", version: consentVersion }),
    });
    // The endpoint also accepts previously unsubscribed addresses without reactivating them.
    if (response.ok && (await response.json()).ok === true) return "accepted";
  } catch {
    // A failed or unconfirmed signup must leave the new account usable.
  }
  return "unconfirmed";
}
