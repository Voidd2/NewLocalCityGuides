"use client";

import { useAuth } from "@/lib/auth-context";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowUpRight, Bike, Clock, Footprints, LockKeyhole, Route } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { publicRoutePreviews } from "@/data/public-route-seo";
import type { Locale } from "@/i18n/config";

export function RouteCards() {
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const { hasGuide } = useAuth();
  return (
    <div className="route-grid">
      {publicRoutePreviews.map((route) => {
        const Mode = route.type === "walking" ? Footprints : Bike;
        const title = route.type === "cycling" ? "cycle" : route.slug === "centrum-route" ? "centre" : "market";
        return (
          <Link href={`/routes/${route.slug}`} key={route.slug} className="tour-card">
            <div className="tour-cover">
              <Image
                src={route.image}
                fill
                alt=""
                sizes="(min-width: 760px) 32vw, 95vw"
                className="object-cover"
              />
              <span>
                {hasGuide ? <Mode size={16} /> : <LockKeyhole size={15} />} {t("routePreview." + route.type)}{!hasGuide && " · " + t("guideGate.preview")}
              </span>
            </div>
            <div className="tour-copy">
              <h3>
                {t("walk." + title)} <ArrowUpRight size={22} />
              </h3>
              <p>{route.copy[locale].subtitle}</p>
              <div className="tour-meta">
                <Route size={16} />
                {locale === "en" ? route.distance.replace(",", ".") : route.distance}
                <Clock size={16} />
                {route.duration[locale]}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
