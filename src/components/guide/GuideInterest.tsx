"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, CheckCircle } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { useAuth } from "@/lib/auth-context";
import { formatGuidePrice } from "../../lib/product";
import styles from "./MemberNavigation.module.css";

const copy = {
  nl: {
    price: "Introductieprijs per persoon",
    note: "De verkoop is nog niet gestart. Wil je één e-mail als de verkoop binnen 12 weken start?",
    ask: "Mail me bij de verkoopstart",
    saved: "Je aanvraag voor één e-mail is opgeslagen.",
    cancel: "Aanvraag intrekken",
    cancelled: "Je aanvraag is ingetrokken.",
    failed: "We konden je aanvraag niet controleren. Probeer het opnieuw.",
    retry: "Opnieuw controleren",
    loading: "Even geduld…",
  },
  en: {
    price: "Introductory price per person",
    note: "Sales haven’t started yet. You can request one email if the guide goes on sale within 12 weeks.",
    ask: "Email me when sales open",
    saved: "Your request for one email has been saved.",
    cancel: "Cancel request",
    cancelled: "Your request was cancelled.",
    failed: "We couldn’t confirm your request. Please try again.",
    retry: "Check again",
    loading: "Please wait…",
  },
  de: {
    price: "Einführungspreis pro Person",
    note: "Der Verkauf hat noch nicht begonnen. Auf Wunsch bekommst du einmalig eine E-Mail, falls der Verkauf in den nächsten 12 Wochen startet.",
    ask: "Per E-Mail zum Verkaufsstart informieren",
    saved: "Deine Anfrage für eine einmalige E-Mail ist gespeichert.",
    cancel: "Anfrage zurückziehen",
    cancelled: "Deine Anfrage wurde zurückgezogen.",
    failed: "Wir konnten deine Anfrage nicht bestätigen. Versuche es erneut.",
    retry: "Erneut prüfen",
    loading: "Bitte warten…",
  },
};

type Status = "loading" | "ready" | "saved" | "cancelled" | "failed";

async function interest(owner: string, locale: Locale, signal: AbortSignal, method: "GET" | "POST" | "DELETE") {
  const response = await fetch("/api/guide-interest", {
    method, signal, cache: "no-store",
    ...(method === "GET" ? {} : {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(method === "POST" ? { owner, locale, notify: true } : { owner }),
    }),
  });
  if (!response.ok) throw new Error();
  const result = await response.json();
  if (result.owner !== owner || typeof result.notify !== "boolean") throw new Error();
  return result.notify;
}

function RequestForm({ owner, locale }: { owner: string; locale: Locale }) {
  const [status, setStatus] = useState<Status>("loading");
  const current = useRef<AbortController | null>(null);
  const text = copy[locale];
  useEffect(() => {
    const request = new AbortController();
    current.current = request;
    const timer = setTimeout(() => request.abort(), 10000);
    interest(owner, locale, request.signal, "GET")
      .then(saved => { if (current.current === request) setStatus(saved ? "saved" : "ready"); })
      .catch(() => { if (current.current === request) setStatus("failed"); })
      .finally(() => clearTimeout(timer));
    return () => {
      current.current?.abort();
      current.current = null;
    };
  }, [owner, locale]);

  async function submit() {
    if (status === "loading") return;
    const method = status === "saved" ? "DELETE" : status === "failed" ? "GET" : "POST";
    setStatus("loading");
    const request = new AbortController();
    current.current = request;
    const timer = setTimeout(() => request.abort(), 10000);
    try {
      const saved = await interest(owner, locale, request.signal, method);
      if (current.current === request) setStatus(saved ? "saved" : method === "DELETE" ? "cancelled" : "ready");
    } catch {
      if (current.current === request) setStatus("failed");
    } finally { clearTimeout(timer); }
  }

  return <>
    <p>{text.note}</p>
    <div role="status">
      {status === "saved" && <strong><CheckCircle size={16} aria-hidden />{text.saved}</strong>}
      {status === "cancelled" && text.cancelled}
      {status === "failed" && text.failed}
    </div>
    <button type="button" className={status === "saved" ? "walk-text-link" : "walk-button"}
      disabled={status === "loading"} onClick={submit}>
      {status === "saved" ? text.cancel : status === "loading" ? text.loading : status === "failed"
        ? text.retry : <><Bell size={17} aria-hidden />{text.ask}</>}
    </button>
  </>;
}

export function GuideInterest({ locale }: { locale: Locale }) {
  const { user, hasGuide, sessionError, isLoggingOut, logoutFailed, isLoading } = useAuth();
  if (!user || hasGuide || sessionError || isLoggingOut || logoutFailed || isLoading) return null;
  // An isolated local provider rehearsal. There is no checkout endpoint in the app.
  if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_CWS_CHECKOUT_DEMO === "1"
    && /^cws-checkout-[a-f0-9]{12}@local\.test$/.test(user.email)) {
    return <section className={styles.price}>
      <div><b>{formatGuidePrice(locale)}</b> {copy[locale].price}</div>
      <a className="walk-button" href={"http://127.0.0.1:3272/" + locale}>
        {{ nl: "Lokale proefbetaling", en: "Test checkout", de: "Testzahlung" }[locale]}
      </a>
    </section>;
  }
  return <section className={styles.price}>
    <div><b>{formatGuidePrice(locale)}</b> {copy[locale].price}</div>
    <RequestForm key={user.id} owner={user.id} locale={locale} />
  </section>;
}
