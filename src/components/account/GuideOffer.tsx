"use client";

import Image from "next/image";
import { ArrowRight, Footprints } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { isLocationVideoPublished } from "@/data/video-status";
import type { Locale } from "@/i18n/config";
import { formatGuidePrice } from "../../lib/product";
import { MemberLink } from "../guide/MemberNavigation";
import { plannerCopy } from "../planner/copy";
import styles from "./Account.module.css";

const offer = {
  nl: {
    label: "Volledige stadsgids",
    intro: "Kies je startpunt en wandel op je eigen tempo. Pauzeer onderweg of ga met de kinderen op speurtocht.",
  },
  en: {
    label: "Full city guide",
    intro: "Choose your starting point and walk at your own pace. Stop for a break or try the family challenges along the way.",
  },
  de: {
    label: "Kompletter Stadtführer",
    intro: "Wähle deinen Startpunkt und geh in deinem Tempo. Mach eine Pause oder löse unterwegs Rätsel mit den Kindern.",
  },
};

export function GuideOffer({ compact = false }: { compact?: boolean }) {
  const locale = useLocale() as Locale;
  const t = offer[locale];
  const labels = useTranslations();
  return (
    <section className={compact ? styles.smallOffer : [styles.cover, styles.guideOffer].join(" ")}>
      {!compact && <Image src="/images/leiden/avond.jpg" fill loading="eager" sizes="(min-width: 900px) 55vw, 95vw" alt="" />}
      <div className={styles.offerText}>
        <span><Footprints size={17} aria-hidden />{t.label}<span>{labels("pricing.availability")}</span></span>
        <h2>{plannerCopy[locale].title}</h2>
        {!compact && <p>{t.intro}</p>}
        <p className={styles.facts}>
          {labels("pricing.guideFacts")}{isLocationVideoPublished("WELCOME") && " · " + labels("pricing.filmFacts")}
        </p>
        <div className={styles.buyRow}>
          <div>
            <span className="block text-sm">{labels("pricing.estimate")}</span>
            <strong>{formatGuidePrice(locale)}</strong> <small>{labels("pricing.perPerson")}</small>
          </div>
          <MemberLink className="walk-button" href="/pricing">{labels("guideGate.see")}<ArrowRight size={18} aria-hidden /></MemberLink>
        </div>
      </div>
    </section>
  );
}
