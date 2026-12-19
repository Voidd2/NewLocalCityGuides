"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { formatGuidePrice } from "@/lib/product";

const PremiumRouteExperience = dynamic(
  () => import("./PremiumRouteExperience").then((m) => m.PremiumRouteExperience),
  { ssr: false, loading: () => <div className="min-h-40 animate-pulse rounded-2xl bg-gray-100" /> },
);

export function PremiumRouteBoundary({ slug }: { slug: string }) {
  const { hasPaid, isLoggedIn, isLoading } = useAuth();
  const t = useTranslations();
  const locale = useLocale();
  if (hasPaid) return <PremiumRouteExperience slug={slug} />;
  return (
    <section className="guide-band">
      <div>
        <h2>
          {t("nav.cityGuide")} · {formatGuidePrice(locale)}
        </h2>
        <p>{t("walk.priceNote")}</p>
        {slug === "centrum-route" ? (
          <Link className="walk-text-link" href="/sample">
            {t("sample.try")}
            <ArrowRight size={16} />
          </Link>
        ) : (
          !isLoggedIn &&
          !isLoading && (
            <Link href="/login" className="walk-text-link">
              {t("routePreview.loginCta")} <ArrowRight size={16} />
            </Link>
          )
        )}
      </div>
      <Link href="/pricing" className="walk-button">
        {t("walk.unlock")}
        <ArrowRight size={17} />
      </Link>
    </section>
  );
}
