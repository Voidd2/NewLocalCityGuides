"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, Map } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { RouteCards } from "./RouteCards";

export function RoutesOverview() {
  const t = useTranslations();
  const { hasPaid } = useAuth();
  return (
    <div className="walk-wrap guide-page">
      <div className="walk-label">{t("walk.city")}</div>
      <h1>{t("walk.routes")}</h1>
      <p className="guide-intro">{t("walk.routesIntro")}</p>
      <Link href="/sample" className="free-walk-link">
        <span>
          <strong>{t("sample.try")}</strong>
          <small>{t("sample.hint")}</small>
        </span>
        <ArrowRight size={21} />
      </Link>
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
    </div>
  );
}
