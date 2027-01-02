import "server-only";
import { after } from "next/server";
import { isLocale, type Locale } from "../i18n/config";
import { authRetryAfter, createPasswordReset, resetPassword } from "./auth-server";
import { privateJson, readPrivateJson } from "./private-response";
import { SITE_URL } from "./seo";
import { limited } from "./session-server";
import { mailEnabled, sendMail } from "./transactional-mail";

const mailCopy: Record<Locale, { subject: string; text: (link: string) => string }> = {
  nl: {
    subject: "Kies een nieuw wachtwoord voor CityWalkStories",
    text: link => `Hallo,\n\nVia deze link kies je een nieuw wachtwoord voor je account bij CityWalkStories:\n\n${link}\n\nDe link werkt één uur en één keer. Heb je dit niet aangevraagd? Dan hoef je niets te doen en blijft je wachtwoord hetzelfde.\n\nCityWalkStories`,
  },
  en: {
    subject: "Choose a new password for CityWalkStories",
    text: link => `Hello,\n\nUse this link to choose a new password for your CityWalkStories account:\n\n${link}\n\nThe link works once and expires after one hour. If you didn’t request this, you don’t need to do anything and your password stays the same.\n\nCityWalkStories`,
  },
  de: {
    subject: "Neues Passwort für CityWalkStories wählen",
    text: link => `Hallo,\n\nüber diesen Link wählst du ein neues Passwort für dein Konto bei CityWalkStories:\n\n${link}\n\nDer Link funktioniert einmal und ist eine Stunde gültig. Du hast das nicht angefordert? Dann musst du nichts tun und dein Passwort bleibt unverändert.\n\nCityWalkStories`,
  },
};

// Answer before looking up the account. Neither the response nor its timing may
// reveal whether an address is registered.
export async function requestPasswordReset(request: Request) {
  const body = await readPrivateJson(request, 1024);
  if (body instanceof Response) return body;
  const { email: input, locale } = (body ?? {}) as Record<string, unknown>;
  const email = typeof input === "string" ? input.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof locale !== "string" || !isLocale(locale)) {
    return privateJson({ error: "invalid_input" }, 400);
  }
  if (!mailEnabled()) return privateJson({ error: "unavailable" }, 503);
  try {
    const retryAfter = await authRetryAfter(request, "reset", email);
    if (retryAfter) return limited(retryAfter);
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
  // Use the configured domain in production. A forged Host header must not end up in the mail.
  const origin = process.env.NODE_ENV === "development" ? new URL(request.url).origin : SITE_URL;
  after(async () => {
    try {
      const reset = await createPasswordReset(email);
      if (!reset) return;
      const language = reset.language ?? locale;
      // Browsers keep the fragment out of requests, server logs and referrers.
      const { subject, text } = mailCopy[language];
      await sendMail({ to: reset.email, subject, text: text(`${origin}/${language}/login/reset#token=${reset.token}`) });
    } catch (error) {
      console.error("password_reset_mail_failed", error instanceof Error ? error.message : "unknown");
    }
  });
  return privateJson({ ok: true }, 202);
}

export async function completePasswordReset(request: Request) {
  const body = await readPrivateJson(request);
  if (body instanceof Response) return body;
  const { token, password } = (body ?? {}) as Record<string, unknown>;
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(token)) return privateJson({ error: "invalid_link" }, 410);
  if (typeof password !== "string" || password.length < 10 || password.length > 1024) {
    return privateJson({ error: "invalid_password" }, 400);
  }
  try {
    return await resetPassword(token, password) ? privateJson({ ok: true }) : privateJson({ error: "invalid_link" }, 410);
  } catch {
    return privateJson({ error: "unavailable" }, 503);
  }
}
