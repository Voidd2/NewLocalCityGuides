import { findNearestItem, haversineMeters, type GeoPoint, type RoutableItem } from "./route-engine";

export const MAX_GUIDE_ACCURACY = 35;
export const MAX_FIX_AGE_MS = 15_000;

type Fix = GeoPoint & { accuracy: number; timestamp?: number };
export type DirectionsTarget = { id?: string; name: string; coords: GeoPoint | null };

function validPoint(point: GeoPoint) {
  return (
    Number.isFinite(point.lat) && Math.abs(point.lat) <= 90 &&
    Number.isFinite(point.lng) && Math.abs(point.lng) <= 180
  );
}

export function isFreshFix(fix: Fix, now = Date.now()) {
  if (fix.timestamp === undefined || !Number.isFinite(fix.timestamp)) return false;
  const age = now - fix.timestamp;
  return (
    validPoint(fix) && Number.isFinite(fix.accuracy) && fix.accuracy >= 0 &&
    age >= -1_000 && age < MAX_FIX_AGE_MS
  );
}

// The device's own timeout does not include waiting for a permission decision.
// A late result must never replace a manual choice or a newer location.
export async function oneTimePosition(locate: () => Geolocation | undefined, signal: AbortSignal) {
  if (signal.aborted) return;
  return new Promise<GeolocationPosition | undefined>(resolve => {
    const finish = (fix?: GeolocationPosition) => {
      clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      resolve(fix);
    };
    const cancel = () => finish();
    const timer = setTimeout(cancel, 12000);
    signal.addEventListener("abort", cancel);
    try {
      const geo = locate();
      if (!geo) return cancel();
      geo.getCurrentPosition(finish, cancel, { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 });
    } catch { cancel(); }
  });
}

// A GPS fix can suggest one stop. A visitor still confirms it before any visit is recorded.
export function nearbyCandidate<T extends RoutableItem>(unvisited: T[], fix: Fix | null) {
  if (!fix || !(fix.accuracy >= 0 && fix.accuracy <= MAX_GUIDE_ACCURACY)) return null;
  if (fix.timestamp === undefined ? !validPoint(fix) : !isFreshFix(fix)) return null;
  const nearest = findNearestItem(unvisited, fix);
  return nearest?.coords && haversineMeters(fix, nearest.coords) <= 45 ? nearest : null;
}

// The street-level gate before the stairs. The story pin is on the wall above.
// https://www.openstreetmap.org/node/473208777
export const burchtGate = { lat: 52.1587506, lng: 4.4929145 };

function destination({ name, coords, id }: DirectionsTarget) {
  if (id === "L001") return `${burchtGate.lat},${burchtGate.lng}`;
  return coords && validPoint(coords) ? `${coords.lat},${coords.lng}` : name.trim() + ", Leiden";
}

// Send the destination only. The visitor's chosen maps app determines the starting point.
export function directions(place: DirectionsTarget, cycling = false) {
  const query = new URLSearchParams({
    api: "1",
    destination: destination(place),
    travelmode: cycling ? "bicycling" : "walking",
  });
  return "https://www.google.com/maps/dir/?" + query;
}

export function appleDirections(place: DirectionsTarget, cycling = false) {
  const query = new URLSearchParams({ destination: destination(place), mode: cycling ? "cycling" : "walking" });
  return "https://maps.apple.com/directions?" + query;
}
