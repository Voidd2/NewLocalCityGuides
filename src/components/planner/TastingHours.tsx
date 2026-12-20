"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Clock3 } from "lucide-react";
import { isTastingStop, tastingInfo, tastingSchedule } from "../../data/tastings";
import type { Locale } from "../../i18n/config";

const labels = {
  nl: {
    title: "Openingstijden", open: "Open volgens rooster", closed: "Gesloten volgens rooster",
    check: "Controleer de feestdaguren", today: "vandaag", next: "Volgende opening",
    week: "Weekrooster · lokale tijd in Leiden", source: "Openingstijden op de website",
  },
  en: {
    title: "Opening hours", open: "Open as scheduled", closed: "Closed as scheduled",
    check: "Check holiday hours", today: "today", next: "Next opening",
    week: "Weekly hours · Leiden local time", source: "Check the shop’s website",
  },
  de: {
    title: "Öffnungszeiten", open: "Laut Plan geöffnet", closed: "Laut Plan geschlossen",
    check: "Feiertagszeiten prüfen", today: "heute", next: "Nächste Öffnung",
    week: "Wochenplan · Ortszeit in Leiden", source: "Zeiten beim Anbieter prüfen",
  },
};

export function TastingHours({ id, locale, at }: { id: string; locale: Locale; at?: Date }) {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    if (at || !isTastingStop(id)) return;
    // Keep statically rendered pages date-independent. A supplied arrival time stays fixed.
    function refresh() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(refresh, 60_000 - (current.getTime() % 60_000));
    }
    let timer = window.setTimeout(refresh, 0);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [at, id]);

  const when = at ?? now;
  const info = when ? tastingInfo(id, locale, when) : undefined;
  const schedule = info ?? tastingSchedule(id, locale);
  if (!schedule) return null;
  const t = labels[locale];
  const status = !info ? t.title : info.uncertain ? t.check : info.open ? t.open : t.closed;
  return (
    <details className="group/hours my-3 w-full min-w-0 border-y border-navy-900/15 text-sm font-normal leading-5 text-navy-900">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 py-2.5 [&::-webkit-details-marker]:hidden">
        <Clock3 size={16} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <strong className="font-semibold">{status}</strong>
          {info?.hasHoursToday && <span className="tabular-nums"> · {t.today} {info.today}</span>}
          {info && !info.open && info.nextOpening && (
            <span className="mt-1 block">
              {t.next} · <time dateTime={info.nextOpening.toISOString()}>{info.nextLabel}</time>
            </span>
          )}
        </span>
        <ChevronDown size={17} className="group-open/hours:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pt-1 text-xs font-semibold">{t.week}</div>
      <dl className="my-2 space-y-1">
        {schedule.week.map(({ day, hours }, index) => (
          <div className={`flex flex-wrap justify-between gap-x-3 ${info?.dayIndex === index ? "font-bold" : ""}`} key={day}>
            <dt>{day}</dt>
            <dd className="tabular-nums">{info?.dayIndex === index ? info.today : hours}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 text-navy-800">{schedule.warning}</div>
      <a
        className="inline-flex min-h-11 items-center gap-1 font-semibold underline underline-offset-4"
        href={schedule.website}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t.source} <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </details>
  );
}
