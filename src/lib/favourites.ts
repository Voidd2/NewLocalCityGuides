// Older installations stored a single list for the entire browser. Never
// silently attach that list to the next account to sign in on this device.
const legacy = "cws:favourites:v1";
const changed = "cws:favourites-changed";
const memory = new Map<string, string>();

function key(owner: string) {
  return "cws:favourites:v2:" + owner;
}
function read(name: string) {
  if (memory.has(name)) return memory.get(name)!;
  try { return localStorage.getItem(name) ?? ""; }
  catch { return ""; }
}

const valid = (id: string) => /^[LS]\d{3}$/.test(id);
export function favouriteIds(value: string) {
  return new Set(value.split(",").filter(valid));
}

export const favouriteSnapshot = (owner?: string) => owner ? read(key(owner)) : "";
export const hasLegacyFavourites = () => favouriteIds(read(legacy)).size > 0;

export function subscribeFavourites(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(changed, notify);
  };
}

function write(owner: string, ids: Set<string>) {
  const name = key(owner);
  const value = [...ids].join(",");
  try {
    localStorage.setItem(name, value);
    memory.delete(name);
    return true;
  } catch {
    memory.set(name, value);
    return false;
  }
}

export function toggleFavourite(owner: string, id: string) {
  if (!owner || !valid(id)) return;
  const ids = favouriteIds(favouriteSnapshot(owner));
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  write(owner, ids);
  window.dispatchEvent(new Event(changed));
}

export function importFavourites(owner: string) {
  if (!owner) return false;
  const ids = favouriteIds(favouriteSnapshot(owner));
  for (const id of favouriteIds(read(legacy))) ids.add(id);
  let saved = write(owner, ids);
  if (saved) {
    try { localStorage.removeItem(legacy); } catch { saved = false; }
  }
  window.dispatchEvent(new Event(changed));
  return saved;
}
