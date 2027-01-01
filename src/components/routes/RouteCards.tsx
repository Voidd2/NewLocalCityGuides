"use client";

import { useAuth } from "@/lib/auth-context";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowUpRight, Bike, Clock, Footprints, LockKeyhole, Route } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { publicRoutePreviews } from "@/data/public-route-seo";
import type { Locale } from "@/i18n/config";

// Set the level on pages where the cards follow the page title directly.
export function RouteCards({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const { hasPaid } = useAuth();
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
                {hasPaid ? <Mode size={16} /> : <LockKeyhole size={15} />} {t("routePreview." + route.type)}{!hasPaid && " · " + t("guideGate.preview")}
              </span>
            </div>
            <div className="tour-copy">
              <h3 aria-level={headingLevel}>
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
