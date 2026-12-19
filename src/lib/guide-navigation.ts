import { findNearestItem, haversineMeters, type GeoPoint, type RoutableItem } from "./route-engine";

export const MAX_GUIDE_ACCURACY = 35;

// A GPS fix can suggest one stop. A visitor still confirms it before any visit is recorded.
export function nearbyCandidate<T extends RoutableItem>(
  unvisited: T[], fix: (GeoPoint & { accuracy: number }) | null,
) {
  if (!fix || !(fix.accuracy >= 0 && fix.accuracy <= MAX_GUIDE_ACCURACY)) return null;
  const nearest = findNearestItem(unvisited, fix);
  return nearest?.coords && haversineMeters(fix, nearest.coords) <= 45 ? nearest : null;
}

export function directions(place: RoutableItem & { name: string }, cycling = false) {
  const target = place.coords ? `${place.coords.lat},${place.coords.lng}` : place.name + ", Leiden";
  const query = new URLSearchParams({ api: "1", destination: target, travelmode: cycling ? "bicycling" : "walking" });
  return "https://www.google.com/maps/dir/?" + query;
}
