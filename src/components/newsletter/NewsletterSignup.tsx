"use client";

import { useId, useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { ArrowRight, Mail } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { consentVersion, newsletterCopy, type NewsletterSource } from "@/lib/newsletter-copy";
import styles from "./Newsletter.module.css";

type SignupProps = { source?: NewsletterSource; variant?: "compact" | "wide" };

export function NewsletterSignup({ variant = "compact", source }: SignupProps) {
  const locale = useLocale() as Locale;
  const copy = newsletterCopy[locale];
  const id = useId();
  const wide = variant === "wide";
  const [status, setStatus] = useState<"idle" | "busy" | "sent" | "failed" | "invalid" | "devOnly" | "limited">("idle");

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "busy") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("busy");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        signal: AbortSignal.timeout(14000),
        body: JSON.stringify({
          email: data.get("email"), website: data.get("website"), consent: data.has("consent"), futureCities: data.has("futureCities"),
          source: source ?? (wide ? "home" : "footer"), version: consentVersion, locale,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus(result.error === "local_only" ? "devOnly" : response.status === 429 ? "limited" : response.status === 400 ? "invalid" : "failed");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch { setStatus("failed"); }
  }

  return <section className={wide ? styles.wide : styles.compact} aria-labelledby={id}>
    <div className={styles.copy}>
      <span className={styles.label}><Mail size={17} /> {copy.label}</span>
      <h2 id={id}>{copy.title}</h2>
      <p>{copy.intro}</p>
    </div>
    <div className={styles.panel}>
      {status !== "sent" && <form method="post" action="/api/newsletter" onSubmit={subscribe}>
        <input hidden tabIndex={-1} autoComplete="off" name="website" />
        <div className={styles.row}>
          <input aria-label={copy.email} name="email" type="email" maxLength={254} required autoComplete="email" placeholder={copy.email} />
        </div>
        <label><input name="consent" type="checkbox" required /><span>{copy.consent}</span></label>
        <label><input name="futureCities" type="checkbox" /><span>{copy.future}</span></label>
        <div className={styles.row}>
          <button type="submit" disabled={status === "busy"}>
            {status === "busy" ? copy.busy : copy.submit} <ArrowRight size={17} />
          </button>
        </div>
      </form>}
      <div role="status" aria-live="polite">
        {status !== "idle" && status !== "busy" && <p className={styles.notice}>{copy[status]}</p>}
      </div>
      <p className={styles.details}>{copy.details} <Link href="/privacy/newsletter">{copy.unsubscribe}</Link> · <Link href="/privacy#newsletter">{copy.privacy}</Link></p>
    </div>
  </section>;
}
