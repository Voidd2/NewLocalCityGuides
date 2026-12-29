import { routeStars, syncRoutes, type RouteState, type Scope } from "./route-sync";

const STORAGE_KEY = "ylcg_saved_routes";
export const ROUTES_CHANGED_EVENT = "ylcg:routes-changed";

export interface SavedRoute {
  id: string;
  name: string;
  locationIds: string[];
  createdAt: string;
  arrivedLocationIds: string[];
  family?: boolean;
  stars?: string[];
  sourceRouteId?: string;
  isLoop?: boolean;
  featuredLocalStop?: "schaapsvis-daily";
  optimizedAt?: string;
}

let account: Scope | null = null;
const memory = new Map<string, string>();
let syncing = false;
let queued = false;

function read(key: string) {
  try { return memory.get(key) ?? localStorage.getItem(key); }
  catch { return memory.get(key) ?? null; }
}

function state(): RouteState {
  const raw = account && read(STORAGE_KEY + ":" + account.owner);
  try {
    const data = raw && JSON.parse(raw);
    if (Array.isArray(data?.routes) && Array.isArray(data?.pending)) return data;
  } catch { /* Ignore incomplete browser storage. */ }
  return { routes: [], pending: [] };
}

function notify() {
  window.dispatchEvent(new CustomEvent(ROUTES_CHANGED_EVENT));
}

// A local bookmark, independent of confirmed arrivals and server sync.
// Opening a different route on this phone must not erase the previous walk.
export type SavedPosition = { routeId: string; stopId: string | null };
const positionPrefix = "cws:saved-position:v1:";

export function getSavedPosition(): SavedPosition | null {
  if (!account) return null;
  try {
    const saved = JSON.parse(read(positionPrefix + account.owner) || "null");
    if (typeof saved?.routeId === "string" && (saved.stopId === null || typeof saved.stopId === "string")) {
      return { routeId: saved.routeId, stopId: saved.stopId };
    }
  } catch { /* A damaged bookmark should not prevent a walk. */ }
  return null;
}

export function savePosition(position: SavedPosition | null) {
  if (!account) return;
  const key = positionPrefix + account.owner;
  const value = position ? JSON.stringify(position) : "";
  if ((read(key) ?? "") === value) return;
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
    memory.delete(key);
  } catch { memory.set(key, value); }
  notify();
}

export function resumableRoute(routes: SavedRoute[], position: SavedPosition | null) {
  return routes.find(route => route.id === position?.routeId && getVisitedCount(route) < route.locationIds.length);
}

// Skip for now without changing the route, its start point or the visit count.
export function nextPendingStop(
  places: readonly { id: string }[], arrived: readonly string[], current: string,
) {
  const index = places.findIndex(place => place.id === current);
  if (index < 0) return places.find(place => !arrived.includes(place.id))?.id ?? null;
  for (let offset = 1; offset < places.length; offset++) {
    const id = places[(index + offset) % places.length].id;
    if (!arrived.includes(id)) return id;
  }
  return null;
}

function store(next: RouteState) {
  if (!account) return;
  const key = STORAGE_KEY + ":" + account.owner;
  const data = JSON.stringify(next);
  try {
    localStorage.setItem(key, data);
    memory.delete(key);
  } catch { memory.set(key, data); }
  notify();
}

export async function refreshSavedRoutes() {
  if (!account?.sync) return;
  if (syncing) { queued = true; return; }
  syncing = true;
  const scope = account;
  const local = state();
  try {
    const routes = await syncRoutes(scope.owner, local);
    if (routes && scope === account && JSON.stringify(local) === JSON.stringify(state())) {
      store({ routes, pending: [] });
    }
  } catch {
    // Keep unsent changes for the next edit, reconnect or session refresh.
  } finally {
    syncing = false;
    if (queued) {
      queued = false;
      void refreshSavedRoutes();
    }
  }
}

export function setRouteAccount(next: Scope | null) {
  if (account?.owner !== next?.owner || account?.sync !== next?.sync) {
    account = next;
    notify();
  }
  void refreshSavedRoutes();
}

function readAll() { return state().routes; }

function writeAll(routes: SavedRoute[], ...changed: string[]) {
  store({ routes, pending: [...new Set([...state().pending, ...changed])] });
  void refreshSavedRoutes();
}

// Old devices have unscoped data. Only import it on explicit request from the current account.
export function legacyRoutes() {
  try {
    if (!account || read(STORAGE_KEY + ":imported")) return [];
    const parsed = JSON.parse(read(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is SavedRoute =>
      typeof item?.id === "string" && Array.isArray(item.locationIds) && Array.isArray(item.arrivedLocationIds)) : [];
  } catch { return []; }
}

export function importLegacyRoutes() {
  if (!account) return;
  const routes = readAll();
  const added = legacyRoutes().filter((item) => !routes.some((route) => route.id === item.id));
  if (added.length) {
    writeAll([...routes, ...added], ...added.map((item) => item.id));
    try {
      if (!memory.has(STORAGE_KEY + ":" + account.owner)) localStorage.setItem(STORAGE_KEY + ":imported", "1");
    } catch { /* Leave the legacy copy accessible for another attempt. */ }
  }
}

export function pendingSync() { return Boolean(account?.sync && state().pending.length); }

export function getSavedRoutes(): SavedRoute[] {
  return readAll();
}

export function getSavedRouteById(id: string): SavedRoute | undefined {
  return readAll().find((r) => r.id === id);
}

export function saveRoute(
  name: string,
  locationIds: string[],
  options: Pick<SavedRoute, "sourceRouteId" | "isLoop" | "featuredLocalStop" | "family" | "stars"> = {},
): SavedRoute {
  const { stars, ...settings } = options;
  const route: SavedRoute = {
    id: crypto.randomUUID(),
    name,
    locationIds,
    createdAt: new Date().toISOString(),
    arrivedLocationIds: [],
    ...settings,
    ...(stars && { stars: routeStars(locationIds, stars) }),
  };
  const all = readAll();
  all.unshift(route);
  writeAll(all, route.id);
  return route;
}

export function deleteSavedRoute(id: string): void {
  if (getSavedPosition()?.routeId === id) savePosition(null);
  writeAll(readAll().filter((r) => r.id !== id), id);
}

export function addLocationToRoute(routeId: string, locationId: string): "added" | "duplicate" {
  const all = readAll();
  const route = all.find((r) => r.id === routeId);
  if (!route) return "duplicate";
  if (route.locationIds.includes(locationId)) return "duplicate";
  route.locationIds.push(locationId);
  writeAll(all, routeId);
  return "added";
}

export function markArrived(routeId: string, locationId: string): void {
  const all = readAll();
  const route = all.find((r) => r.id === routeId);
  if (!route) return;
  if (route.locationIds.includes(locationId) && !route.arrivedLocationIds.includes(locationId)) {
    route.arrivedLocationIds.push(locationId);
    writeAll(all, routeId);
  }
}

// A challenge can be completed independently of confirming the visit.
export function addRouteStar(routeId: string, placeId: string): boolean {
  const routes = readAll();
  const route = routes.find((entry) => entry.id === routeId);
  if (!route?.locationIds.includes(placeId) || route.stars?.includes(placeId)) return false;
  route.stars = [...(route.stars ?? []), placeId];
  writeAll(routes, routeId);
  return true;
}

export function getVisitedCount(route: SavedRoute): number {
  const routeIds = new Set(route.locationIds);
  return new Set(route.arrivedLocationIds.filter((id) => routeIds.has(id))).size;
}

export function updateRouteOrder(routeId: string, locationIds: string[]): SavedRoute | undefined {
  const all = readAll();
  const route = all.find((item) => item.id === routeId);
  if (!route) return undefined;
  const knownIds = new Set(route.locationIds);
  const uniqueIds = [...new Set(locationIds)].filter((id) => knownIds.has(id));
  if (uniqueIds.length !== knownIds.size) return undefined;
  route.locationIds = uniqueIds;
  route.optimizedAt = new Date().toISOString();
  writeAll(all, routeId);
  return route;
}
