import type { Locale } from "../i18n/config";
import type { RouteData } from "./routes";
import { localSpots } from "./local-spots";
import { regularMarketCancelled, tastingOpen, tastingStops } from "./tastings";
import { haversineMeters, type GeoPoint } from "../lib/route-engine";
import type { WalkingNetwork } from "../lib/walking-network";

export interface LeidenTimeParts {
  weekday: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";
  month: number;
  day: number;
  hour: number;
}

export interface ConditionalRouteStop {
  id: "C052";
  name: string;
  description: string;
  coords: { lat: number; lng: number };
  category: string;
}

export function getLeidenTimeParts(now: Date = new Date()): LeidenTimeParts {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Amsterdam",
    weekday: "short",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    weekday: value("weekday") as LeidenTimeParts["weekday"],
    month: Number(value("month")),
    day: Number(value("day")),
    hour: Number(value("hour")),
  };
}

export function isLeidensOntzetDate(now: Date = new Date()): boolean {
  const { month, day } = getLeidenTimeParts(now);
  return month === 10 && day === 3;
}

export function isLeidenMarketOpen(now: Date = new Date()): boolean {
  const { weekday, month, day, hour } = getLeidenTimeParts(now);
  return (weekday === "Wed" || weekday === "Sat") && hour >= 8 && hour < 17 &&
    !regularMarketCancelled(month, day);
}

// For immediate departures only. A preview with a planned arrival uses tastingOpen at that time.
export function availableTastings(now: Date, origin?: GeoPoint | null, graph?: WalkingNetwork | null) {
  return tastingStops.filter((stop) => {
    if (!tastingOpen(stop.id, now, stop.minutes)) return false;
    if (!origin) return true;
    // Keep the search rooted at the shop: successive GPS fixes can reuse the same distance tree.
    const distance = graph?.distance(graph.snap(stop.coords), graph.snap(origin));
    const direct = haversineMeters(origin, stop.coords);
    const meters = distance !== undefined && Number.isFinite(distance) ? Math.max(distance, direct) : direct * 1.25;
    // Round up because the scheduled refresh runs on whole-minute boundaries.
    return tastingOpen(stop.id, now, stop.minutes + Math.ceil(meters / 70));
  });
}

// A closed stop is temporarily skipped, never deleted from a saved route during GPS optimisation.
export function reorderAvailableStops(saved: string[], ordered: string[]) {
  const available = new Set(ordered);
  let index = 0;
  return saved.map((id) => available.has(id) ? ordered[index++] : id);
}

export function applyDateAwareRoute(route: RouteData, now: Date = new Date()): RouteData {
  if (route.activeVariant || route.dateVariant !== "leidens-ontzet" || !isLeidensOntzetDate(now)) return route;
  // The Van der Werf statue belongs next to the Steenschuur stop, not before Rapenburg.
  const locationIds = route.locationIds.filter((id) => id !== "L010");
  locationIds.splice(locationIds.indexOf("L009") + 1, 0, "L012");
  return {
    ...route,
    title: `${route.title} – 3 Oktober`,
    subtitle: "Speciale route voor Leidens Ontzet",
    description: "Op 3 oktober maakt de Hortus-stop plaats voor Leidens Ontzet. Zo sluit de route aan op de viering en het verhaal van het beleg en de bevrijding van Leiden.",
    tags: [...new Set([...route.tags, "3 Oktober", "Leidens Ontzet"])],
    locationIds,
    stops: locationIds.length,
    activeVariant: "leidens-ontzet",
  };
}

export function getConditionalRouteStops(
  route: RouteData | undefined,
  locale: Locale,
  now: Date = new Date(),
): ConditionalRouteStop[] {
  if (!route?.conditionalStops?.includes("nieuwe-rijn-market") || !isLeidenMarketOpen(now)) return [];
  const verifiedMarketPoint = localSpots.find((spot) => spot.id === "S060")?.coords;
  if (!verifiedMarketPoint) return [];
  const copy = {
    nl: { name: "Nieuwe Rijn-markt", description: "Op woensdag en zaterdag is hier doorgaans markt van 08.00 tot 17.00 uur. Op feestdagen kan dat anders zijn." },
    en: { name: "Nieuwe Rijn market", description: "The market usually runs from 08:00 to 17:00 on Wednesdays and Saturdays. Holidays may affect the schedule." },
    de: { name: "Markt an der Nieuwe Rijn", description: "Mittwochs und samstags ist hier meist von 8 bis 17 Uhr Markt. An Feiertagen sind Änderungen möglich." },
  }[locale];
  return [{ id: "C052", name: copy.name, description: copy.description, coords: verifiedMarketPoint, category: "markt" }];
}
