"use client";

import { useState, useSyncExternalStore } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { newsletterCopy } from "@/lib/newsletter-copy";
import type { Locale } from "@/i18n/config";

function subscribeHash(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}
type Status = "idle" | "busy" | "confirmed" | "removed" | "pendingJoin" | "pending" | "expired" | "error";

export function NewsletterManage() {
  const copy = newsletterCopy[useLocale() as Locale];
  const fragment = useSyncExternalStore(subscribeHash, () => location.hash, () => "");
  const match = /^#(confirm|unsubscribe)=([0-9a-f]{64})$/.exec(fragment);
  const action = match?.[1] === "confirm" ? "confirm" : "unsubscribe";
  const [result, record] = useState<{ fragment: string; status: Status }>({ fragment: "", status: "idle" });
  const status = fragment && result.fragment !== fragment ? "idle" : result.status;
  const setStatus = (value: Status) => record({ fragment, status: value });

  async function submit() {
    if (!match || status === "busy") return;
    setStatus("busy");
    try {
      const response = await fetch("/api/newsletter/manage", {
        method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, token: match[2] }), signal: AbortSignal.timeout(20000),
      });
      if (response.status === 410) return setStatus("expired");
      if (!response.ok) return setStatus("error");
      const { pending } = await response.json();
      setStatus(action === "confirm" ? (pending ? "pendingJoin" : "confirmed") : (pending ? "pending" : "removed"));
      if (window.location.hash === fragment) window.history.replaceState(null, "", window.location.pathname);
    } catch { setStatus("error"); }
  }

  return <section className="mx-auto max-w-xl px-6 py-16 text-navy-900">
    <h1 className="font-display text-4xl">{copy.label}</h1>
    <div className="mt-6 space-y-4 leading-7">
      {match && ["idle", "busy", "error"].includes(status) && <>
        <p>{action === "confirm" ? copy.consent + (match[2].startsWith("1") ? " " + copy.future : "") : copy.stop}</p>
        <button className="walk-button" onClick={submit} disabled={status === "busy"}>
          {status === "busy" ? copy.busy : copy[action]}
        </button>
      </>}
      <p role="status">{status === "idle" || status === "busy" ? (!match ? copy.details : "") : copy[status]}</p>
      <p><a className="underline" href="mailto:privacy@citywalkstories.com?subject=CityWalkStories%20newsletter">{copy.help}</a></p>
      <Link className="walk-text-link" href="/privacy#newsletter">{copy.privacy}</Link>
    </div>
  </section>;
}
