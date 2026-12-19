"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Check } from "lucide-react";
import { locations } from "@/data/locations";
import { publicRoutePreviews } from "@/data/public-route-seo";
import { formatGuidePrice } from "@/lib/product";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";

export function PricingPage() {
  const t = useTranslations();
  const locale = useLocale();
  const { isLoggedIn, hasPaid } = useAuth();
  return (
    <div className="walk-wrap guide-page pricing-guide">
      <div className="story-layout">
        <div>
          <span className="walk-label">{t("walk.city")}</span>
          <h1 className="story-heading">{t("nav.cityGuide")}</h1>
          <p className="story-intro">
            {t("walk.guideIntro", { count: locations.length, routes: publicRoutePreviews.length })}
          </p>
          {!hasPaid && (
            <div className="guide-price">
              <strong>{formatGuidePrice(locale)}</strong> {t("pricing.perPerson")}
            </div>
          )}
          <div className="walk-actions">
            <Link className="walk-button" href={hasPaid ? "/routes" : "/sample"}>
              {t(hasPaid ? "home.viewRoutes" : "sample.try")}
              <ArrowRight size={18} />
            </Link>
            {!isLoggedIn && (
              <Link href="/login" className="walk-text-link">
                {t("nav.login")}
              </Link>
            )}
          </div>
          <p className="sale-note">{hasPaid ? t("home.packageActive") : t("walk.priceNote")}</p>
          <h2>{t("pricing.includes")}</h2>
          <ul className="check-list">
            {[
              "pricing.allRoutesInLeiden",
              "routePreview.fullStories",
              "routePreview.gpsGuidance",
              "routePreview.progress",
              "pricing.customRoutes",
            ].map((key) => (
              <li key={key}>
                <Check size={18} />
                {t(key)}
              </li>
            ))}
          </ul>
          <p>{t("walk.videoNote")}</p>
        </div>
        <div className="detail-photo">
          <Image
            src="/images/leiden/herfst.jpg"
            fill
            priority
            sizes="(min-width:860px) 42vw, 100vw"
            className="object-cover"
            alt=""
          />
        </div>
      </div>
    </div>
  );
}
