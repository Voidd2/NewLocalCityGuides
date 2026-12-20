import { haversineMeters } from "./route-engine";
import type { LocationData } from "../data/locations";

export const choices = ["seen", "liked", "passed", "neutral"] as const;
export type Preference = (typeof choices)[number];
export type Preferences = Record<string, Preference>;
// Only opaque identifiers are needed to remember a free sample visit.
export const historicalIds = new Set(Array.from({ length: 44 }, (_, i) => "L" + String(i + 1).padStart(3, "0")));
export function validPreferences(raw: unknown): raw is Preferences {
  return Boolean(
    raw &&
      typeof raw === "object" &&
      !Array.isArray(raw) &&
      Object.entries(raw).every(([id, value]) => historicalIds.has(id) && choices.includes(value)),
  );
}
export function parsePreferences(raw: unknown): Preferences {
  return validPreferences(raw) ? raw : {};
}

// A deliberate "neutral" lets someone revisit a stop even when old saved walks still contain it.
export function withPreviousVisits(prefs: Preferences, visited: string[]) {
  const result = { ...prefs };
  for (const id of visited) if (historicalIds.has(id) && !result[id]) result[id] = "seen";
  return result;
}
export function unpack(prefs: Preferences) {
  function list(value: Preference) {
    return Object.keys(prefs).filter((id) => prefs[id] === value);
  }
  return { seen: list("seen"), liked: list("liked"), passed: list("passed") };
}

// Several distinct stories share a doorway. Don't route a visitor back there.
export function excludeNearby(seen: string[], passed: string[], locations: Pick<LocationData, "id" | "coords">[]) {
  const visited = locations.flatMap((p) => (p.coords && seen.includes(p.id) ? [p.coords] : []));
  const nearby = locations.filter(
    (p) => p.coords && visited.some((point) => haversineMeters(point, p.coords!) < 15),
  );
  return [...new Set([...passed, ...seen, ...nearby.map((p) => p.id)])];
}
