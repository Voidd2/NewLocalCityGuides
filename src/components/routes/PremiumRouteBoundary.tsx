"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";

const PremiumRouteExperience = dynamic(
  () => import("./PremiumRouteExperience").then((m) => m.PremiumRouteExperience),
  { ssr: false, loading: () => <div className="min-h-40 animate-pulse rounded-2xl bg-gray-100" /> },
);

export function PremiumRouteBoundary({ slug }: { slug: string }) {
  const { hasPaid } = useAuth();
  const t = useTranslations();
  if (hasPaid) return <PremiumRouteExperience slug={slug} />;
  return (
    <section className="guide-band">
      <div>
        <h2>{t("nav.cityGuide")}</h2>
        <p>{t("walk.priceNote")}</p>
        <Link className="walk-text-link" href="/pricing">
          {t("walk.unlock")}
          <ArrowRight size={16} />
        </Link>
      </div>
      <Link href="/sample" className="walk-button">
        {t("sample.try")}
        <ArrowRight size={17} />
      </Link>
    </section>
  );
}
