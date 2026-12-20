"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { availableTastings, getConditionalRouteStops } from "@/data/route-conditions";
import { getActiveSchaapsvisSpot } from "@/data/schaapsvis";
import { tastingInfo, tastingStops } from "@/data/tastings";
import { TastingHours } from "@/components/planner/TastingHours";
import type { RouteData } from "@/data/routes";
import type { Locale } from "@/i18n/config";
import { useWalkingNetwork } from "@/lib/use-walking-network";
import type { GeoPoint } from "@/lib/route-engine";
import type { RoutePlace } from "@/lib/route-places";
import { guideCopy } from "@/components/location/guide-copy";

const MapLibreMap = dynamic(() => import("@/components/map/MapLibreMap").then((m) => m.MapLibreMap), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse rounded-2xl bg-warm-100" />,
});

export function GuideMap({
  places,
  active,
  onSelect,
  position,
  loop,
  cycling = false,
  approach,
}: {
  places: RoutePlace[];
  active: string | null;
  onSelect: (id: string) => void;
  position?: GeoPoint | null;
  loop?: boolean;
  cycling?: boolean;
  approach?: GeoPoint;
}) {
  const locale = useLocale() as Locale;
  const pins = useMemo(
    () =>
      places.flatMap((place) =>
        place.coords
          ? [
              {
                id: place.id,
                name: place.name,
                category: place.mainTheme,
                kind: place.kind,
                ...place.coords,
              },
            ]
          : [],
      ),
    [places],
  );
  const coordinates = useMemo(() => {
    const points = pins.map(({ lat, lng }) => ({ lat, lng }));
    if (loop && points.length > 1) points.push(points[0]);
    if (approach) points.unshift(approach);
    return points;
  }, [pins, loop, approach]);
  const { graph } = useWalkingNetwork(!cycling && coordinates.length >= 2);
  const path = useMemo(() => !cycling && graph?.path(coordinates), [graph, coordinates, cycling]);
  const targets = useMemo(() => {
    const grouped = new Map<string, (typeof pins)[number] & { icon: string }>();
    pins.forEach((pin, index) => {
      const coords = graph && path ? graph.point(graph.snap(pin)) : pin;
      const key = coords.lat + "," + coords.lng;
      const prev = grouped.get(key);
      grouped.set(key, {
        ...pin,
        ...coords,
        id: prev && active !== pin.id ? prev.id : pin.id,
        icon: prev ? prev.icon + "·" + (index + 1) : String(index + 1),
      });
    });
    return Array.from(grouped.values());
  }, [pins, graph, path, active]);
  if (!pins.length) return null;
  return (
    <figure>
      <div className="h-64 overflow-hidden rounded-2xl bg-warm-100 lg:h-96">
        <MapLibreMap
          pins={targets}
          selectedId={active}
          onSelectPin={onSelect}
          userLocation={position}
          routeCoordinates={path ? path.points : coordinates}
        />
      </div>
      <figcaption className="mt-2 text-xs leading-5 text-gray-600">
        {path ? (
          <>
            {
              {
                nl: "Geschatte wandelroute. Volg onderweg de borden bij afsluitingen.",
                en: "Estimated walking route. Follow local signs at closures.",
                de: "Geschätzter Fußweg. Beachte örtliche Sperrungen.",
              }[locale]
            }{" "}
            <a
              className="underline"
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
            >
              © OpenStreetMap
            </a>{" "}
            ·{" "}
            <a className="underline" href="/routing/leiden.json" download>
              ODbL
            </a>
          </>
        ) : (
          guideCopy[locale].mapNote
        )}
      </figcaption>
    </figure>
  );
}

// Recheck departures on the minute and immediately when returning from another maps app.
export function useGuideClock(enabled: boolean) {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    if (!enabled) return;
    function refresh() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(refresh, 60_000 - (current.getTime() % 60_000));
    }
    let timer = window.setTimeout(refresh, 0);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [enabled]);
  return now;
}

export function GuideExtras({ route, at, available, savedIds }: {
  route?: RouteData;
  at?: Date;
  available?: ReturnType<typeof availableTastings>;
  savedIds?: string[];
}) {
  const t = useTranslations("routes");
  const locale = useLocale() as Locale;
  const clock = useGuideClock(!at && Boolean(route?.featuredLocalStop || route?.conditionalStops?.length));
  const now = at ?? clock;
  if (!now || !route) return null;
  const showFish = route.featuredLocalStop && !tastingStops.some((s) => s.kind === "fish" && savedIds?.includes(s.id));
  const fish = showFish && (available ?? availableTastings(now)).find((s) => s.kind === "fish");
  const local = showFish ? tastingInfo(fish ? fish.id : getActiveSchaapsvisSpot(now).id, locale, now) : null;
  const markets = getConditionalRouteStops(route, locale, now);
  if (!markets.length && !local) return null;
  return (
    <aside className="space-y-3 rounded-2xl bg-warm-100 p-5 text-sm leading-6">
      <h3 className="font-bold">{guideCopy[locale].extras}</h3>
      {local && (
        <div>
          {fish && !local.uncertain ? (
            <>
              <Link href={`/ontdek/${local.id}`} className="font-semibold underline underline-offset-4">
                {t("localStop")} · {local.name}
              </Link>
              <p>{local.address} · {local.minutes} min</p>
              <p>{local.disclosure}</p>
            </>
          ) : <h4 className="font-semibold">{local.name}</h4>}
          {!fish && local.open && !local.uncertain && <p>{{
            nl: "Er is te weinig tijd voor een pauze van tien minuten.",
            en: "There isn’t enough time for a ten-minute stop.",
            de: "Für eine Pause von zehn Minuten bleibt zu wenig Zeit.",
          }[locale]}</p>}
          <TastingHours id={local.id} locale={locale} at={now} />
        </div>
      )}
      {markets.map((item) => (
        <div key={item.id}>
          <h4 className="font-semibold">{item.name}</h4>
          <p>{item.description}</p>
        </div>
      ))}
    </aside>
  );
}
