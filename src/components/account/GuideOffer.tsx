"use client";

import Image from "next/image";
import { ArrowRight, Footprints } from "lucide-react";
import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/config";
import { formatGuidePrice } from "../../lib/product";
import { MemberLink } from "../guide/MemberNavigation";
import { plannerCopy } from "../planner/copy";
import styles from "./Account.module.css";

const offer = {
  nl: {
    label: "Volledige stadsgids",
    soon: "Binnenkort te koop",
    intro: "Kies je startpunt en wandel op je eigen tempo. Pauzeer onderweg of ga met de kinderen op speurtocht.",
    facts: "13 haltes op de wandeling · 44 plekken met verhalen · 20 films",
    price: "per persoon",
    action: "Gids kopen",
  },
  en: {
    label: "Full city guide",
    soon: "Coming soon",
    intro: "Choose your starting point and walk at your own pace. Stop for a break or try the family challenges along the way.",
    facts: "13 stops on the walk · Stories at 44 places · 20 films",
    price: "per person",
    action: "Buy the guide",
  },
  de: {
    label: "Kompletter Stadtführer",
    soon: "Bald erhältlich",
    intro: "Wähle deinen Startpunkt und geh in deinem Tempo. Mach eine Pause oder löse unterwegs Rätsel mit den Kindern.",
    facts: "13 Stationen auf dem Rundgang · Geschichten an 44 Orten · 20 Filme",
    price: "pro Person",
    action: "Stadtführer kaufen",
  },
};

export function GuideOffer({ compact = false }: { compact?: boolean }) {
  const locale = useLocale() as Locale;
  const t = offer[locale];
  return (
    <section className={compact ? styles.smallOffer : [styles.cover, styles.guideOffer].join(" ")}>
      {!compact && <Image src="/images/leiden/avond.jpg" fill loading="eager" sizes="(min-width: 900px) 55vw, 95vw" alt="" />}
      <div className={styles.offerText}>
        <span><Footprints size={17} aria-hidden />{t.label}<span>{t.soon}</span></span>
        <h2>{plannerCopy[locale].title}</h2>
        {!compact && <p>{t.intro}</p>}
        <p className={styles.facts}>{t.facts}</p>
        <div className={styles.buyRow}>
          <div><strong>{formatGuidePrice(locale)}</strong> <small>{t.price}</small></div>
          <MemberLink className="walk-button" href="/pricing">{t.action}<ArrowRight size={18} aria-hidden /></MemberLink>
        </div>
      </div>
    </section>
  );
}
