import type { SavedRoute } from "./saved-routes";

export type RouteState = { routes: SavedRoute[]; pending: string[] };
export type Scope = { owner: string; sync: boolean };

// Only replay locally edited routes. Missing dirty IDs are explicit deletions.
// Keep visits from both devices and retain added stops during concurrent edits.
export function mergeRoutes(remote: SavedRoute[], local: RouteState) {
  const changed = new Set(local.pending);
  const routes = new Map(remote.map((item) => [item.id, item]));
  for (const id of changed) {
    const incoming = local.routes.find((item) => item.id === id);
    if (!incoming) {
      routes.delete(id);
      continue;
    }
    const previous = routes.get(id);
    if (!previous) {
      routes.set(id, incoming);
      continue;
    }
    const [first, second] = (previous.optimizedAt ?? "") > (incoming.optimizedAt ?? "")
      ? [previous, incoming] : [incoming, previous];
    routes.set(id, {
      ...first,
      locationIds: [...new Set([...first.locationIds, ...second.locationIds])],
      arrivedLocationIds: [...new Set([...first.arrivedLocationIds, ...second.arrivedLocationIds])],
    });
  }
  return [...routes.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function syncRoutes(owner: string, local: RouteState) {
  const api = "/api/premium/progress";
  const signal = AbortSignal.timeout(10000);
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(api, { cache: "no-store", signal });
    if (!response.ok) return null;
    const remote = await response.json() as { owner: string; revision: number; routes: SavedRoute[] };
    if (remote.owner !== owner) return null;
    if (!local.pending.length) return remote.routes;
    const routes = mergeRoutes(remote.routes, local);
    const update = await fetch(api, {
      method: "PUT", signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ owner, revision: remote.revision, routes }),
    });
    if (update.status === 409) continue;
    return update.ok ? routes : null;
  }
  return null;
}
