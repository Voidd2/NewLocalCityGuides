"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getConditionalRouteStops } from "@/data/route-conditions";
import { getSchaapsvisRouteCopy } from "@/data/schaapsvis";
import type { RouteData } from "@/data/routes";
import type { Locale } from "@/i18n/config";
import type { GeoPoint } from "@/lib/route-engine";
import type { RoutePlace } from "@/lib/route-places";
import { guideCopy } from "@/components/location/guide-copy";

const MapLibreMap = dynamic(() => import("@/components/map/MapLibreMap").then((m) => m.MapLibreMap), {
  ssr: false, loading: () => <div className="h-full animate-pulse rounded-2xl bg-warm-100" />,
});

export function GuideMap({ places, active, onSelect, position, loop }: {
  places: RoutePlace[];
  active: string | null;
  onSelect: (id: string) => void;
  position?: GeoPoint | null;
  loop?: boolean;
}) {
  const locale = useLocale() as Locale;
  const pins = useMemo(() => places.flatMap((place) => place.coords ? [{
    id: place.id, name: place.name, category: place.mainTheme, kind: place.kind, ...place.coords,
  }] : []), [places]);
  const coordinates = useMemo(() => {
    const points = pins.map(({ lat, lng }) => ({ lat, lng }));
    if (loop && points.length > 1) points.push(points[0]);
    return points;
  }, [pins, loop]);
  if (!pins.length) return null;
  return <figure>
    <div className="h-64 overflow-hidden rounded-2xl bg-warm-100 lg:h-96">
      <MapLibreMap pins={pins} selectedId={active} onSelectPin={onSelect}
        userLocation={position} routeCoordinates={coordinates} />
    </div>
    <figcaption className="mt-2 text-xs leading-5 text-gray-600">{guideCopy[locale].mapNote}</figcaption>
  </figure>;
}

export function GuideExtras({ route }: { route?: RouteData }) {
  const t = useTranslations("routes");
  const locale = useLocale() as Locale;
  const local = route?.featuredLocalStop ? getSchaapsvisRouteCopy(locale) : null;
  const markets = getConditionalRouteStops(route, locale);
  if (!markets.length && !local) return null;
  return <aside className="space-y-3 rounded-2xl bg-warm-100 p-5 text-sm leading-6">
    <h3 className="font-bold">{guideCopy[locale].extras}</h3>
    {local && <div>
      <Link href={`/ontdek/${local.spot.id}`} className="font-semibold underline underline-offset-4">
        {t("localStop")} · {local.spot.name}
      </Link>
      <p>{local.description}</p>
    </div>}
    {markets.map((item) => <div key={item.id}>
      <h4 className="font-semibold">{item.name}</h4>
      <p>{item.description}</p>
    </div>)}
  </aside>;
}
