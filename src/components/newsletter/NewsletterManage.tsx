"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { newsletterCopy } from "@/lib/newsletter-copy";
import type { Locale } from "@/i18n/config";
import styles from "./Newsletter.module.css";

function subscribeHash(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

type Status = "idle" | "busy" | "removed" | "limited" | "expired" | "error" | "devOnly";

export function NewsletterManage() {
  const copy = newsletterCopy[useLocale() as Locale];
  const fragment = useSyncExternalStore(subscribeHash, () => location.hash, () => "");
  const [result, record] = useState<{ fragment: string; status: Status }>({ fragment: "", status: "idle" });
  const status = fragment && result.fragment !== fragment ? "idle" : result.status;
  const setStatus = (value: Status) => record({ fragment, status: value });
  const token = status === "expired" ? undefined : /^#unsubscribe=([0-9a-f]{64})$/.exec(fragment)?.[1];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "busy") return;
    const fields = new FormData(event.currentTarget);
    const payload = token ? { token } : { email: fields.get("email"), website: fields.get("website") };
    setStatus("busy");
    try {
      const response = await fetch("/api/newsletter/manage", {
        method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unsubscribe", ...payload }), signal: AbortSignal.timeout(14000),
      });
      if (response.status === 429) return setStatus("limited");
      if (response.status === 410) {
        window.history.replaceState(null, "", window.location.pathname);
        return setStatus("expired");
      }
      if (!response.ok) return setStatus((await response.json()).error === "local_only" ? "devOnly" : "error");
      setStatus("removed");
      if (window.location.hash === fragment) window.history.replaceState(null, "", window.location.pathname);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch { setStatus("error"); }
  }

  return <section className="mx-auto max-w-xl px-6 py-16 text-navy-900">
    <h1 className="font-display text-4xl">{copy.stopTitle}</h1>
    <div className="mt-6 space-y-4 leading-7">
      <p role="status">{status === "idle" || status === "busy" ? copy.stop : copy[status]}</p>
      {status !== "removed" && <form method="post" action="/api/newsletter/manage" onSubmit={submit}>
        {!token && <div className={styles.row}>
          <input hidden tabIndex={-1} autoComplete="off" name="website" />
          <input aria-label={copy.email} name="email" type="email" maxLength={254} required autoComplete="email" placeholder={copy.email} />
        </div>}
        <button type="submit" className="walk-button" disabled={status === "busy"}>
          {status === "busy" ? copy.busy : copy.unsubscribe}
        </button>
      </form>}
      <p><a className="underline" href="mailto:privacy@citywalkstories.com?subject=CityWalkStories%20newsletter">{copy.help}</a></p>
      <Link className="walk-text-link" href="/privacy#newsletter">{copy.privacy}</Link>
    </div>
  </section>;
}
