"use client";

import { type FormEvent, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";

const text = {
  nl: {
    title: "Contact", intro: "Heb je een vraag of klopt er iets niet in de gids? Gebruik dit formulier. We antwoorden per e-mail.",
    mailbox: "info@citywalkstories.com ontvangt nog geen e-mail.",
    email: "Je e-mailadres", message: "Je bericht", hint: "Deel geen gevoelige gegevens.",
    length: "5 tot 2.000 tekens", send: "Bericht versturen", busy: "Bezig met versturen…",
    sent: "Bedankt, we hebben je bericht ontvangen.", limited: "Je hebt te vaak geprobeerd. Probeer het later opnieuw.",
    invalid: "Controleer je e-mailadres en schrijf een bericht van 5 tot 2.000 tekens.",
    error: "Versturen is niet gelukt. Probeer het later opnieuw.",
    local: "Gebruik voor deze lokale test een adres zoals test@example.invalid.",
    data: "Haascom is verantwoordelijk voor je gegevens en verwijdert je bericht en e-mailadres uiterlijk na 90 dagen uit deze site.",
    privacy: "Privacy", unsubscribe: "Afmelden voor de nieuwsbrief",
  },
  en: {
    title: "Contact", intro: "Have a question or spotted a mistake in the guide? Use this form and we’ll reply by email.",
    mailbox: "info@citywalkstories.com is not yet receiving email.",
    email: "Your email address", message: "Your message", hint: "Please leave out any sensitive information.",
    length: "5 to 2,000 characters", send: "Send message", busy: "Sending…",
    sent: "Thank you. We’ve received your message.", limited: "Too many attempts. Please try again later.",
    invalid: "Check your email address and enter a message of 5 to 2,000 characters.",
    error: "We couldn’t send your message. Please try again later.",
    local: "Use an address such as test@example.invalid for this local test.",
    data: "Haascom is responsible for your data and deletes your message and email address from this site within 90 days.",
    privacy: "Privacy", unsubscribe: "Unsubscribe from the newsletter",
  },
  de: {
    title: "Kontakt", intro: "Hast du eine Frage oder einen Fehler im Stadtführer entdeckt? Nutze dieses Formular. Wir antworten per E-Mail.",
    mailbox: "info@citywalkstories.com empfängt noch keine E-Mails.",
    email: "Deine E-Mail-Adresse", message: "Deine Nachricht", hint: "Bitte teile keine sensiblen Daten mit.",
    length: "5 bis 2.000 Zeichen", send: "Nachricht senden", busy: "Wird gesendet…",
    sent: "Danke, deine Nachricht ist bei uns eingegangen.", limited: "Zu viele Versuche. Bitte versuche es später erneut.",
    invalid: "Prüfe deine E-Mail-Adresse und gib eine Nachricht mit 5 bis 2.000 Zeichen ein.",
    error: "Die Nachricht konnte nicht gesendet werden. Bitte versuche es später erneut.",
    local: "Verwende für diesen lokalen Test eine Adresse wie test@example.invalid.",
    data: "Haascom ist für deine Daten verantwortlich und löscht deine Nachricht und E-Mail-Adresse spätestens nach 90 Tagen von dieser Website.",
    privacy: "Datenschutz", unsubscribe: "Newsletter abbestellen",
  },
};

const field = "mt-1.5 block min-w-0 w-full rounded-xl border border-navy-700/50 bg-white px-4 py-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700";

export function ContactForm({ locale }: { locale: Locale }) {
  const t = text[locale];
  const [status, setStatus] = useState<"idle" | "busy" | "sent" | "invalid" | "limited" | "local" | "error">("idle");
  const busy = status === "busy";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get("email") ?? "").trim();
    const message = String(fields.get("message") ?? "").trim();
    if (!email || email.length > 254 || message.length < 5 || message.length > 2000) return setStatus("invalid");
    if (process.env.NODE_ENV === "development" && !email.toLowerCase().endsWith(".invalid")) return setStatus("local");
    setStatus("busy");
    try {
      const response = await fetch("/api/contact", {
        method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message, locale, website: fields.get("website") ?? "" }),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429) return setStatus("limited");
      if (response.status === 400) {
        const body = await response.json().catch(() => null);
        return setStatus(body?.error === "local_only" ? "local" : "invalid");
      }
      if (response.status !== 202) return setStatus("error");
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="mx-auto max-w-xl px-5 py-8 text-navy-900 [overflow-wrap:anywhere] sm:py-12">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{t.title}</h1>
      <p className="mt-3 leading-6">{t.intro}</p>
      <p className="mt-1 text-sm leading-5 text-navy-700">{t.mailbox}</p>
      {status !== "sent" && (
        <form className="mt-6 space-y-4" method="post" action="/api/contact" onSubmit={submit} aria-busy={busy}>
          <input hidden tabIndex={-1} autoComplete="off" name="website" />
          <label className="block text-sm font-semibold">
            {t.email}
            <input className={field} name="email" type="email" required autoComplete="email" maxLength={254} readOnly={busy} />
          </label>
          <div>
            <label htmlFor="contact-message" className="block text-sm font-semibold">{t.message}</label>
            <textarea className={field + " resize-y"} name="message" id="contact-message" rows={4} required
              minLength={5} maxLength={2000} aria-describedby="contact-hint" readOnly={busy} />
            <p id="contact-hint" className="mt-2 text-sm text-navy-700">{t.hint} · {t.length}</p>
          </div>
          {status !== "idle" && status !== "busy" && <p role="alert" className="text-sm font-semibold text-orange-700">{t[status]}</p>}
          <button type="submit" className="walk-button w-full disabled:opacity-70 sm:w-auto" disabled={busy}>
            {busy ? t.busy : t.send} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>
      )}
      <div role="status">
        {status === "sent" && <p className="mt-6 flex items-center gap-3 rounded-xl bg-warm-100 p-5 font-semibold">
          <CheckCircle2 className="shrink-0" size={22} aria-hidden="true" />{t.sent}
        </p>}
      </div>
      <footer className="mt-6 border-t border-navy-900/15 pt-4 text-sm leading-5 text-navy-700">
        <p>{t.data}</p>
        <div className="mt-1 flex flex-wrap gap-x-6 font-semibold underline underline-offset-4">
          <Link className="inline-flex min-h-11 items-center" href="/privacy">{t.privacy}</Link>
          <Link className="inline-flex min-h-11 items-center" href="/privacy/newsletter">{t.unsubscribe}</Link>
        </div>
      </footer>
    </section>
  );
}
