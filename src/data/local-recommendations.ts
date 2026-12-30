import { getActiveSchaapsvisSpot, getSchaapsvisRouteCopy, schaapsvisLocations, type SupportedLocale } from "./schaapsvis";
import { getLeidenTimeParts } from "./route-conditions";
import { localSpots } from "./local-spots";
import { haversineMeters } from "../lib/route-engine";

export interface LocalRecommendation {
  id: string;
  name: string;
  type: "visboer" | "stroopwafel" | "restaurant" | "winkel";
  description: {
    nl: string;
    en: string;
    de: string;
  };
  coords?: { lat: number; lng: number };
  image: string | null;
  featured: boolean;
}

export function getSchaapsvisMessage(locale: SupportedLocale = "nl", now: Date = new Date()): { location: string; description: string; mapsQuery: string; coords: { lat: number; lng: number }; spotId: string } {
  const { spot, description } = getSchaapsvisRouteCopy(locale, now);
  if (!spot.coords) throw new Error(`Schaapsvishandel spot ${spot.id} has no coordinates`);
  return {
    location: spot.name,
    description,
    mapsQuery: spot.address.split(" · ")[0],
    coords: spot.coords,
    spotId: spot.id,
  };
}

export function getSmartPauseIndex(
  stops: Array<{ coords: { lat: number; lng: number } | null }>,
  now: Date = new Date(),
): { index: number; distanceMeters: number } {
  const spot = getActiveSchaapsvisSpot(now);
  const fishCoords = spot.coords;
  if (!fishCoords) return { index: Math.floor(stops.length / 2), distanceMeters: -1 };

  let closestIndex = Math.floor(stops.length / 2);
  let closestDistance = Infinity;

  for (let i = 0; i < stops.length; i++) {
    const stop = stops[i];
    if (!stop.coords) continue;
    const dist = haversineMeters(stop.coords, fishCoords);
    if (dist < closestDistance) {
      closestDistance = dist;
      closestIndex = i;
    }
  }

  const insertIndex = closestIndex < stops.length - 1 ? closestIndex + 1 : closestIndex;

  return {
    index: insertIndex,
    distanceMeters: closestDistance === Infinity ? -1 : Math.round(closestDistance),
  };
}

export function getSchaapsvisContextMessage(distanceMeters: number, locale: SupportedLocale = "nl", now: Date = new Date()): string {
  const { description } = getSchaapsvisRouteCopy(locale, now);
  if (!Number.isFinite(distanceMeters) || distanceMeters < 0) return description;
  const distance = Math.round(distanceMeters);
  const label = { nl: "hemelsbreed", en: "as the crow flies", de: "Luftlinie" }[locale];
  return `${description} · ${distance} m ${label}`;
}

const waffle = localSpots.find((item) => item.id === "S040");
export const localRecommendations: LocalRecommendation[] = [
  {
    id: "schaapsvis",
    name: "Schaapsvishandel",
    type: "visboer",
    description: schaapsvisLocations.shop.description,
    featured: true,
    image: null,
    coords: schaapsvisLocations.shop.coords,
  },
];

if (waffle) {
  localRecommendations.push({
    id: "tony-stroopwafel",
    name: waffle.name,
    type: "stroopwafel",
    description: waffle.description,
    featured: false,
    image: null,
  });
}

export function getRecommendationsForRoute(locale: SupportedLocale = "nl", now: Date = new Date()) {
  const { weekday, hour } = getLeidenTimeParts(now);
  return {
    schaapsvis: getSchaapsvisMessage(locale, now),
    others: localRecommendations.filter((r) =>
      r.id !== "schaapsvis" && (r.id !== "tony-stroopwafel" || (weekday === "Sat" && hour >= 8 && hour < 17))
    ),
  };
}
