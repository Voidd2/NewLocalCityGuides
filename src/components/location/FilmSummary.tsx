import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { useAuth } from "@/lib/auth-context";
import { guideCopy } from "./guide-copy";

type Summary = { title: string; text: string };

// Reads independently of playback, so a failed video still has its written story.
export function FilmSummary({ id, locale, owner }: { id: string; locale: Locale; owner: string }) {
  const { refreshSession } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [summary, setSummary] = useState<Summary | "error" | "expired">();
  const copy = guideCopy[locale];

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => { controller.abort(); setSummary("error"); }, 12000);
    const { signal } = controller;
    async function read() {
      const response = await fetch(`/api/premium/film-summary/${id}?locale=${locale}`, { cache: "no-store", signal });
      if (signal.aborted) return;
      if (response.status === 401 || response.status === 403) {
        setSummary("expired");
        void refreshSession();
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (signal.aborted) return;
      if (data.owner !== owner) {
        setSummary("expired");
        void refreshSession();
        return;
      }
      if (typeof data.title !== "string" || typeof data.text !== "string") throw new Error();
      setSummary({ title: data.title, text: data.text });
    }
    void read().catch(() => { if (!signal.aborted) setSummary("error"); }).finally(() => clearTimeout(timer));
    return () => { controller.abort(); clearTimeout(timer); };
  }, [attempt, id, locale, owner, refreshSession]);

  if (!summary) return <div aria-hidden className="my-4 min-h-40 rounded-xl bg-navy-900/5" />;
  if (typeof summary === "string") return (
    <div role="status" className="mt-4 text-sm">
      <p>{copy[summary]}</p>
      <button type="button" className="min-h-11 font-bold underline" onClick={() => {
        setSummary(undefined);
        setAttempt(n => n + 1);
      }}>{copy.retry}</button>
    </div>
  );
  return (
    <section lang={locale} className="mt-4 mb-2 border-t border-navy-900/15 pt-4 text-navy-900">
      <h3 className="mb-2 font-display text-2xl leading-tight font-semibold">{summary.title}</h3>
      <p className="max-w-prose text-base leading-relaxed">{summary.text}</p>
    </section>
  );
}
