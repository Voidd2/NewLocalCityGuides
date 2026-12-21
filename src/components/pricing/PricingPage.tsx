"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Check, Ticket } from "lucide-react";
import { publicRoutePreviews } from "@/data/public-route-seo";
import { formatGuidePrice } from "@/lib/product";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { isLocationVideoPublished } from "@/data/video-status";
import { filmCopy } from "@/components/location/film-copy";
import type { Locale } from "@/i18n/config";

export function PricingPage({ count }: { count: number }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { isLoggedIn, hasPaid } = useAuth();
  return (
    <div className="walk-wrap guide-page pricing-guide">
      <div className="story-layout">
        <div>
          <span className="walk-label">{t("walk.city")}</span>
          <h1 className="story-heading">{t("nav.cityGuide")}</h1>
          <p className="story-intro">
            {t("walk.guideIntro", { count, routes: publicRoutePreviews.length })}
          </p>
          {!hasPaid && (
            <div className="guide-price">
              <span>{t("pricing.estimate")}</span>
              <strong>{formatGuidePrice(locale)}</strong> {t("pricing.perPerson")}
            </div>
          )}
          <p className="sale-note">{hasPaid ? t("home.packageActive") : t("walk.priceNote")}</p>
          <div className="walk-actions">
            <Link className="walk-button" href={hasPaid ? "/routes" : "/trial"}>
              {t(hasPaid ? "home.viewRoutes" : "guideGate.trial")}
              <ArrowRight size={18} />
            </Link>
            <Link href="/activiteiten" className="walk-text-link">
              <Ticket size={18} />
              {t("tickets.nav")}
            </Link>
          </div>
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
          {isLocationVideoPublished("WELCOME") ? (
            <p>{filmCopy[locale].note}{" "}
              <Link href={hasPaid ? "/films" : "/trial"} className="font-bold underline">{hasPaid ? filmCopy[locale].explore : t("guideGate.trial")}</Link>
            </p>
          ) : <p>{t("walk.videoNote")}</p>}
          <p>{t("tickets.a1")}</p>
          {!isLoggedIn && (
            <Link href="/login" className="walk-text-link mt-3">
              {t("routePreview.loginCta")}
              <ArrowRight size={17} />
            </Link>
          )}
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
