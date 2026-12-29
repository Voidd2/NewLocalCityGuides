"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Map as MapIcon, MapPin, Route } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Link } from "@/i18n/navigation";
import { formatGuidePrice } from "../../lib/product";

const views = [
  { src: "avond", label: "Turfmarkt", position: "center 53%" },
  { src: "molen", label: "Molen de Put", position: "center 50%" },
  { src: "koornbrug", label: "Nieuwe Rijn", position: "center 55%" },
];

export function HeroSection() {
  const locale = useLocale() as "nl" | "en" | "de";
  const t = useTranslations();
  const { hasPaid } = useAuth();
  const [index, setIndex] = useState(0);
  const view = views[index];
  const move = (offset: number) => setIndex((i) => (i + offset + views.length) % views.length);
  return (
    <section className="walk-hero">
      <Image
        key={view.src}
        src={view.src === "koornbrug" ? "/images/leiden/koornbrug.webp" : `/images/leiden/${view.src}.jpg`}
        alt={view.label + ", Leiden"}
        fill
        sizes="(max-width: 600px) 600px, 100vw"
        preload={index === 0}
        style={{ objectPosition: view.position }}
        className="hero-photo"
      />
      <div className="walk-wrap hero-front">
        <div className="hero-copy">
          <div className="walk-label">
            <MapPin size={17} strokeWidth={2.2} />
            {t("walk.city")}
          </div>
          <h1>
            {t("walk.title")}
            <br />
            <em>{t("walk.accent")}</em>
          </h1>
          <p>{t("walk.subtitle")}</p>
          <div className="hero-actions">
            <Link href={hasPaid ? "/plan" : "/trial"} className="walk-button">
              <Route size={19} />
              {hasPaid ? { nl: "Plan je wandeling", en: "Plan a walk", de: "Route planen" }[locale] : t("guideGate.trial")}
            </Link>
            <Link href={hasPaid ? "/map" : "/pricing"} className="walk-button outline-button">
              {hasPaid && <MapIcon size={19} />}
              {hasPaid ? t("home.openMap") : t("guideGate.see") + " · " + formatGuidePrice(locale)}
            </Link>
          </div>
          <Link className="hero-sample" href="/#how">
            {t("home.howItWorks")} <ArrowRight size={17} />
          </Link>
        </div>
        <div className="hero-switch">
          <div className="hero-indicator">
            {views.map(({ src, label }, i) => (
              <button key={src} aria-label={label} aria-pressed={i === index} onClick={() => setIndex(i)} />
            ))}
          </div>
          <div className="hero-location">
            <span aria-live="polite">
              <MapPin size={16} /> {view.label}
            </span>
            <button onClick={() => move(-1)} aria-label={t("walk.prev")}>
              <ArrowLeft size={18} />
            </button>
            <button onClick={() => move(1)} aria-label={t("walk.next")}>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
