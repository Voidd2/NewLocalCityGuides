"use client";

import { RouteDetail } from "./RouteDetail";
import { usePremiumRoutes } from "@/lib/use-premium-routes";
import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/config";
import { guideCopy } from "@/components/location/guide-copy";

export function PremiumRouteExperience({ slug }: { slug: string }) {
  const { routes, loading, reviewsEnabled } = usePremiumRoutes();
  const copy = guideCopy[useLocale() as Locale];
  const route = routes.find((item) => item.slug === slug);
  if (!route) return loading
    ? <div className="min-h-40 animate-pulse rounded-2xl bg-gray-100" />
    : <div className="rounded-2xl bg-warm-100 p-6 text-sm text-navy-800" role="alert">
      {copy.temporarily} <button className="min-h-11 font-bold underline" onClick={() => window.location.reload()}>{copy.retry}</button>
    </div>;
  return <RouteDetail route={route} reviewsEnabled={reviewsEnabled} />;
}
