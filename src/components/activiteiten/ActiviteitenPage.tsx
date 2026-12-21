"use client";

import { Suspense, useRef, useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { CircleHelp, ArrowRight } from "lucide-react";
import { MemberLink as Link } from "../guide/MemberNavigation";
import styles from "./Tickets.module.css";
import { LastTicketRoute } from "./JourneyPlanner";

type Props = { offers: { id: string; kind: string; card: ReactNode }[] };

const types = ["everything", "duo", "water", "museum", "garden", "tour"];

function Filtered({ offers }: Props) {
  const type = useSearchParams().get("type") || "everything";
  return <Catalogue offers={offers} type={types.includes(type) ? type : "everything"} />;
}

function Catalogue({ type, offers }: Props & { type: string }) {
  const current = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const selected = current.current;
    const parent = selected?.parentElement;
    if (parent && selected) parent.scrollLeft = selected.offsetLeft - parent.offsetLeft - 20;
  }, [type]);
  const t = useTranslations("tickets");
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
        {items.map((item) => (
          <div id={item.id} key={item.id} className={styles.target}>
            {item.card}
          </div>
        ))}
      </div>
    </>
  );
}
export function ActiviteitenPage({ offers }: Props) {
  const t = useTranslations();
  return (
    <div className={"walk-wrap guide-page " + styles.page}>
      <h1>{t("tickets.title")}</h1>
      <p className="guide-intro">{t("tickets.intro")}</p>
      <LastTicketRoute />
      <Suspense fallback={<Catalogue type="everything" offers={offers} />}>
        <Filtered offers={offers} />
      </Suspense>
      <p className={styles.note}>{t("tickets.hint")}</p>
      <Link className="walk-text-link" href="/activiteiten/hulp">
        <CircleHelp size={17} />
        {t("tickets.help")}
      </Link>
      <div className="guide-band">
        <h2>{t("tickets.guide")}</h2>
        <Link href="/trial" className="walk-button">
          {t("guideGate.trial")}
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
