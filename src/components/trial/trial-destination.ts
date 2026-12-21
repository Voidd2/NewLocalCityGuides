type Tab = { sessionStorage: Pick<Storage, "getItem" | "setItem" | "removeItem"> };
const key = "cws.trial.destination";
const lifetime = 6 * 60 * 60 * 1000;

// A temporary suggestion survives a return from Maps. Only POST /api/trial can grant playback.
export function saveDestination(tab: Tab, owner: string, id: string | null) {
  try {
    if (id === null) tab.sessionStorage.removeItem(key);
    else tab.sessionStorage.setItem(key, JSON.stringify({ owner, id, expires: Date.now() + lifetime }));
  } catch { /* A browser with storage disabled can still choose and confirm a stop. */ }
}

export function loadDestination(tab: Tab, owner: string, stops: { id: string }[]) {
  try {
    const item = JSON.parse(tab.sessionStorage.getItem(key) ?? "null");
    if (item?.owner === owner && Number.isFinite(item.expires) && item.expires > Date.now()
        && stops.some(stop => stop.id === item.id)) return item.id as string;
  } catch { /* Missing or stale data is never proof of arrival. */ }
  saveDestination(tab, owner, null);
  return null;
}
