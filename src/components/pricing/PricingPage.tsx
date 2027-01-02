"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Check, Ticket } from "lucide-react";
import { formatGuidePrice } from "@/lib/product";
import { betaEnabled } from "../../lib/beta";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { sampleStory, trialEntry } from "../guide/trial-entry";
import { filmCopy } from "@/components/location/film-copy";
import type { Locale } from "@/i18n/config";

export function PricingPage({ count }: { count: number }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { isLoggedIn, hasGuide, user } = useAuth();
  const trial = trialEntry(isLoggedIn);
  return (
    <div className="walk-wrap guide-page pricing-guide">
      <div className="story-layout">
        <div>
          <span className="walk-label">{t("walk.city")}</span>
          <h1 className="story-heading">{t("nav.cityGuide")}</h1>
          <p className="story-intro">
            {t("walk.guideIntro", { count })}
          </p>
          {betaEnabled && !user?.hasPaid && <div className="guide-price"><strong>{t("beta.tag")}</strong></div>}
          {!betaEnabled && !hasGuide && (
            <div className="guide-price">
              <span>{t("pricing.estimate")}</span>
              <strong>{formatGuidePrice(locale)}</strong> {t("pricing.perPerson")}
            </div>
          )}
          <p className="sale-note">
            {betaEnabled && !user?.hasPaid ? <>{hasGuide ? t("beta.active") : t("beta.intro")} {t("beta.terms")} {t("beta.tickets")}</> : hasGuide ? t("home.packageActive") : <>
              <strong>{t("guideGate.sales")}</strong>{" "}
              {trial.films && t("pricing.trialAccess")}
            </>}
          </p>
          <div className="walk-actions">
            <Link className="walk-button" href={hasGuide ? "/plan" : trial.href}>
              {t(hasGuide ? "pricing.planWalk" : trial.label)}
              <ArrowRight size={18} />
            </Link>
            {!isLoggedIn && trial.films &&
              <Link href={sampleStory} className="walk-text-link">{t("pricing.readSample")}</Link>}
            {hasGuide && trial.films &&
              <Link href="/films" className="walk-text-link">{filmCopy[locale].explore}</Link>}
          </div>
          <h2>{t("pricing.includes")}</h2>
          <ul className="check-list">
            {[
              trial.films ? "pricing.allRoutesInLeiden" : "pricing.walkOnly",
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
          {!hasGuide && trial.films && <p>{filmCopy[locale].note}</p>}
          <p>{t("tickets.a1")}</p>
          <Link href="/activiteiten" className="walk-text-link">
            <Ticket size={18} />
            {t("tickets.nav")}
          </Link>
          {!isLoggedIn && (
            <Link href="/login" className="walk-text-link ms-4">
              {t("routePreview.loginCta")}
              <ArrowRight size={17} />
            </Link>
          )}
        </div>
        <div className="detail-photo">
          <Image
            src="/images/leiden/herfst.jpg"
            fill
            loading="eager"
            sizes="(min-width:860px) 42vw, 100vw"
            className="object-cover"
            alt=""
          />
        </div>
      </div>
    </div>
  );
}
