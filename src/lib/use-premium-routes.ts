"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/config";
import { getPublicRoutePreview } from "@/data/public-route-seo";
import type { RouteData } from "@/data/routes";

export function usePremiumRoutes(enabled = true) {
  const locale = useLocale() as Locale;
  const [reviewsEnabled, setReviewsEnabled] = useState(false);
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort("timeout"), 15000);
    let active = true;
    fetch("/api/premium/routes", { cache: "no-store", credentials: "same-origin", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("route_access_failed");
        return response.json() as Promise<{ routes: RouteData[]; reviewsEnabled: boolean }>;
      })
      .then((body) => {
        if (active) { setRoutes(body.routes); setReviewsEnabled(body.reviewsEnabled); setError(false); }
      })
      .catch(() => { if (active) { setRoutes([]); setError(true); } })
      .finally(() => { clearTimeout(timeout); if (active) setLoading(false); });
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [enabled]);
  const localized = useMemo(() => routes.map((route) => {
    const preview = getPublicRoutePreview(route.slug);
    if (!preview) return route;
    const copy = preview.copy[locale];
    return { ...route, title: copy.title, subtitle: copy.subtitle, description: copy.intro, duration: preview.duration[locale] };
  }), [routes, locale]);
  return { routes: enabled ? localized : [], loading: enabled && loading, error: enabled && error, reviewsEnabled: enabled && reviewsEnabled };
}
