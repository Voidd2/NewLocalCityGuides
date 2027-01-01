"use client";

import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Map } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { RouteCards } from "./RouteCards";
import { DashboardBack } from "../guide/MemberNavigation";

export function RoutesOverview() {
  const locale = useLocale() as "nl" | "en" | "de";
  const t = useTranslations();
  const { hasPaid, isLoggedIn } = useAuth();
  return (
    <div className="walk-wrap guide-page">
      {isLoggedIn ? <DashboardBack className="mb-4" /> : <div className="walk-label">{t("walk.city")}</div>}
      <h1>{t(hasPaid ? "walk.routes" : "guideGate.routesTitle")}</h1>
      <p className="guide-intro">{hasPaid ? {
        nl: "Start Het beste van Leiden waar je nu bent, of kies hieronder een andere route. Je kunt onderweg altijd pauzeren.",
        en: "Start The best of Leiden where you are, or choose another route below. Pause whenever you like.",
        de: "Beginne Das Beste von Leiden an deinem Standort oder wähle unten eine andere Route. Pausen sind jederzeit möglich.",
      }[locale] : t("walk.routesIntro")}</p>
      <div className="mb-5 flex flex-wrap items-center gap-5">
        <Link href={hasPaid ? "/plan" : "/trial"} className="walk-button">
          {hasPaid ? { nl: "Plan vanaf je locatie", en: "Plan from your location", de: "Ab deinem Standort planen" }[locale] : t("guideGate.trial")}
          <ArrowRight size={18} />
        </Link>
        <Link href={hasPaid ? "/my-routes" : "/pricing"} className="walk-text-link">
          <span>
            <strong>{t(hasPaid ? "nav.myRoutes" : "guideGate.see")}</strong>
          </span>
          <ArrowRight size={21} />
        </Link>
      </div>
      <RouteCards headingLevel={2} />
      <div className="guide-band">
        <div>
          <h2>{t("walk.custom")}</h2>
          <p>{hasPaid ? t("home.createRouteDesc") : t("walk.priceNote")}</p>
        </div>
        <Link href={hasPaid ? "/routes/custom" : "/pricing"} className="walk-button">
          {hasPaid ? t("nav.buildRoute") : t("walk.unlock")}
          <ArrowRight size={18} />
        </Link>
      </div>
      {hasPaid && <Link href="/map" className="walk-text-link">
        <Map size={19} />
        {t("home.openMap")}
      </Link>}
      {!isLoggedIn && <div className="mt-10">
        <NewsletterSignup source="routes" variant="wide" />
      </div>}
    </div>
  );
}
