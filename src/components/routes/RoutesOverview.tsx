"use client";

import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Map } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { RouteCards } from "./RouteCards";

export function RoutesOverview() {
  const locale = useLocale() as "nl" | "en" | "de";
  const t = useTranslations();
  const { hasPaid } = useAuth();
  return (
    <div className="walk-wrap guide-page">
      <div className="walk-label">{t("walk.city")}</div>
      <h1>{t("walk.routes")}</h1>
      <p className="guide-intro">{t("walk.routesIntro")}</p>
      <div className="mb-5 flex flex-wrap items-center gap-5">
        <Link href="/plan" className="walk-button">
          {{ nl: "Plan vanaf je locatie", en: "Plan from your location", de: "Ab deinem Standort planen" }[locale]}{" "}
          <ArrowRight size={18} />
        </Link>
        <Link href="/sample" className="walk-text-link">
          <span>
            <strong>{t("sample.try")}</strong>
          </span>
          <ArrowRight size={21} />
        </Link>
      </div>
      <RouteCards />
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
      <Link href="/map" className="walk-text-link">
        <Map size={19} />
        {t("home.openMap")}
      </Link>
      <div className="mt-10">
        <NewsletterSignup source="routes" variant="wide" />
      </div>
    </div>
  );
}
