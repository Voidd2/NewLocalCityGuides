"use client";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { useAuth } from "./auth-context";
import { getSavedRoutes, ROUTES_CHANGED_EVENT } from "./saved-routes";
import {
  historicalIds,
  excludeNearby,
  parsePreferences,
  validPreferences,
  unpack,
  type Preference,
  type Preferences,
} from "./preference-values";
import type { LocationData } from "../data/locations";

type Snapshot = { preferences: Preferences; pending: Preferences };
const prefix = "cws:leiden:preferences:v1:";
const change = "cws:walk-profile";
const memory = new Map<string, string>();
const attempted = new Set<string>();
const offline = new Set<string>();
const busy = new Set<string>();
const again = new Set<string>();
function subscribe(fn: () => void) {
  window.addEventListener(change, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(change, fn);
    window.removeEventListener("storage", fn);
  };
}
const empty = () => "";
function raw(scope: string) {
  const key = prefix + scope;
  try {
    return memory.get(key) ?? localStorage.getItem(key) ?? "";
  } catch {
    return memory.get(key) ?? "";
  }
}
function decode(value: string): Snapshot {
  try {
    const x = JSON.parse(value);
    return { preferences: parsePreferences(x.preferences), pending: parsePreferences(x.pending) };
  } catch {
    return { preferences: {}, pending: {} };
  }
}
function persist(scope: string, data: Snapshot) {
  const key = prefix + scope;
  const value = JSON.stringify(data);
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
  window.dispatchEvent(new Event(change));
}
async function sync(scope: string, owner: string) {
  if (busy.has(scope)) {
    again.add(scope);
    return;
  }
  busy.add(scope);
  let ok = false;
  const sent = decode(raw(scope)).pending;
  const write = Object.keys(sent).length > 0;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const r = await fetch("/api/walk/preferences", {
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal,
      ...(write
        ? {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ owner, changes: sent }),
          }
        : {}),
    });
    if (!r.ok) return;
    const data = await r.json();
    if (data.owner !== owner || !validPreferences(data.preferences)) return;
    const current = decode(raw(scope));
    for (const [id, value] of Object.entries(sent)) if (current.pending[id] === value) delete current.pending[id];
    ok = true;
    persist(scope, { preferences: { ...data.preferences, ...current.pending }, pending: current.pending });
  } catch {
    /* Retry on focus or reconnection. */
  } finally {
    clearTimeout(timer);
    busy.delete(scope);
    attempted.add(scope);
    if (ok) offline.delete(scope);
    else offline.add(scope);
    window.dispatchEvent(new Event(change));
    if (again.delete(scope)) void sync(scope, owner);
  }
}

export function useWalkProfile(locations?: LocationData[]) {
  const { user, isLoading } = useAuth();
  const owner = user?.id;
  const scope = owner ? "account-" + owner : "guest";
  const remote = Boolean(owner && user?.progressEnabled);
  const loaded = useSyncExternalStore(
    subscribe,
    () => !remote || attempted.has(scope),
    () => !remote,
  );
  const delayed = useSyncExternalStore(
    subscribe,
    () => remote && offline.has(scope),
    () => false,
  );
  const personal = useSyncExternalStore(subscribe, () => raw(scope), empty);
  const guest = useSyncExternalStore(subscribe, () => (owner ? raw("guest") : ""), empty);
  const { preferences, pending } = useMemo(() => decode(personal), [personal]);
  const guestData = useMemo(() => decode(guest).preferences, [guest]);
  const lists = useMemo(() => unpack(preferences), [preferences]);
  const excluded = useMemo(() => excludeNearby(lists.seen, lists.passed, locations ?? []), [lists, locations]);
  const apply = useCallback(
    (updates: Preferences) => {
      if (isLoading || !validPreferences(updates)) return;
      const state = decode(raw(scope));
      for (const [id, value] of Object.entries(updates)) {
        state.preferences[id] = value;
        if (owner) state.pending[id] = value;
      }
      persist(scope, state);
      if (remote && owner) void sync(scope, owner);
    },
    [remote, scope, owner, isLoading],
  );
  const choose = useCallback((id: string, value: Preference) => apply({ [id]: value }), [apply]);
  useEffect(() => {
    if (!owner) return;
    function importPrevious() {
      const state = decode(raw(scope));
      const unsaved: Preferences = {};
      for (const route of getSavedRoutes()) {
        for (const id of route.arrivedLocationIds)
          if (historicalIds.has(id) && !state.preferences[id]) unsaved[id] = "seen";
      }
      if (Object.keys(unsaved).length) apply(unsaved);
    }
    const refresh = () => {
      if (remote) void sync(scope, owner!);
    };
    // Import locally saved visits where no account synchronisation is configured.
    // For synced accounts, the API merges previous arrivals after explicit overrides.
    if (!remote) {
      importPrevious();
      window.addEventListener(ROUTES_CHANGED_EVENT, importPrevious);
    }
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener(ROUTES_CHANGED_EVENT, importPrevious);
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [scope, owner, remote, apply]);
  const importable = Object.entries(guestData).filter(([id, v]) => v !== "neutral" && !preferences[id]);
  function takeOver() {
    apply(Object.fromEntries(importable));
    const state = decode(raw("guest"));
    for (const [id, value] of importable) if (state.preferences[id] === value) delete state.preferences[id];
    persist("guest", state);
  }
  return {
    ...lists,
    excluded,
    preferences,
    choose,
    apply,
    importable: importable.length,
    takeOver,
    isLoading: isLoading || !loaded,
    scope,
    remote,
    unsynced: delayed || (remote && Object.keys(pending).length > 0),
  };
}
export type WalkProfile = ReturnType<typeof useWalkProfile>;
