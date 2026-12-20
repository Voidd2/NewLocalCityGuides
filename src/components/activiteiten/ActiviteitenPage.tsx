"use client";

import { Suspense, useRef, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { CircleHelp, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ticketFor, ticketOrder } from "@/data/affiliate-offers";
import type { Locale } from "@/i18n/config";
import { TicketCard } from "./Tickets";
import styles from "./Tickets.module.css";

const types = ["everything", "duo", "water", "museum", "garden", "tour"];

function Filtered() {
  const type = useSearchParams().get("type") || "everything";
  return <Catalogue type={types.includes(type) ? type : "everything"} />;
}

function Catalogue({ type }: { type: string }) {
  const current = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const selected = current.current;
    const parent = selected?.parentElement;
    if (parent && selected) parent.scrollLeft = selected.offsetLeft - parent.offsetLeft - 20;
  }, [type]);
  const t = useTranslations("tickets");
  const locale = useLocale() as Locale;
  const offers = ticketOrder.map((id) => ticketFor(id, locale, "tickets")).filter((item) => item !== null);
  const filters = types.filter((k) => k === "everything" || offers.some((o) => o.kind === k));
  const active = filters.includes(type) ? type : "everything";
  const items = offers.filter((item) => active === "everything" || active === item.kind);
  return (
    <>
      <nav className={styles.filters} aria-label={t("nav")}>
        {filters.map((k) => (
          <Link
            key={k}
            href={k === "everything" ? "/activiteiten" : "/activiteiten?type=" + k}
            ref={active === k ? current : undefined}
            scroll={false}
            aria-current={active === k ? "page" : undefined}
          >
            {t(k)}
          </Link>
        ))}
      </nav>
      <div className={styles.count} role="status">
        {t("count", { count: items.length })}
      </div>
      <div className={styles.grid}>
        {items.map((item, index) => (
          <div id={item.id} key={item.id} className={styles.target}>
            <TicketCard offer={item} eager={index === 0} />
          </div>
        ))}
      </div>
    </>
  );
}
export function ActiviteitenPage() {
  const t = useTranslations();
  return (
    <div className={"walk-wrap guide-page " + styles.page}>
      <h1>{t("tickets.title")}</h1>
      <p className="guide-intro">{t("tickets.intro")}</p>
      <Suspense fallback={<Catalogue type="everything" />}>
        <Filtered />
      </Suspense>
      <p className={styles.note}>{t("tickets.hint")}</p>
      <Link className="walk-text-link" href="/activiteiten/hulp">
        <CircleHelp size={17} />
        {t("tickets.help")}
      </Link>
      <div className="guide-band">
        <h2>{t("tickets.guide")}</h2>
        <Link href="/sample" className="walk-button">
          {t("sample.try")}
          <ArrowRight size={17} />
        </Link>
        <Link href="/ontdek" className="walk-text-link">
          {t("walk.all")}
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
