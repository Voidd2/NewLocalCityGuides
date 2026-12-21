"use client";

import { useMemo, useSyncExternalStore } from "react";

// A walk started directly from the planner lives on this device. Routes that
// were explicitly saved in My routes are synchronised separately.
export type Walk = {
  ids: string[];
  loop: boolean;
  step: number;
  key: string;
  family?: boolean;
  stars?: string[];
};

export const resumeWalkHref = "/plan?resume=1";
const prefix = "cws:walk:leiden:v1:";
const change = "cws:active-walk";
const memory = new Map<string, string>();

export function parseActiveWalk(value: string): Walk | null {
  if (!value) return null;
  try {
    const w = JSON.parse(value);
    if (
      w &&
      Array.isArray(w.ids) &&
      w.ids.length >= 1 &&
      w.ids.length <= 17 &&
      w.ids.every((id: unknown) => typeof id === "string" && /^[LS]\d{3}$/.test(id)) &&
      new Set(w.ids).size === w.ids.length &&
      (w.family === undefined || typeof w.family === "boolean") &&
      (w.stars === undefined || (Array.isArray(w.stars) && w.stars.every((v: unknown) => w.ids.includes(v))
        && new Set(w.stars).size === w.stars.length)) &&
      Number.isInteger(w.step) &&
      w.step >= 0 &&
      typeof w.loop === "boolean" &&
      w.step < w.ids.length + Number(w.loop) &&
      typeof w.key === "string" &&
      w.key.length > 0 &&
      w.key.length <= 48
    ) return w;
  } catch { /* An incomplete write should not block the planner. */ }
  return null;
}

export function activeWalkSnapshot(owner?: string) {
  if (!owner) return "";
  const cached = memory.get(owner);
  if (cached !== undefined) return cached;
  try {
    return localStorage.getItem(prefix + owner) ?? "";
  } catch {
    return "";
  }
}

export function saveActiveWalk(owner: string, walk: Walk | null) {
  if (!owner) return false;
  const value = walk ? JSON.stringify(walk) : "";
  try {
    if (walk) localStorage.setItem(prefix + owner, value);
    else localStorage.removeItem(prefix + owner);
    memory.delete(owner);
  } catch {
    // An empty string also masks an older walk if removing it failed.
    memory.set(owner, value);
  }
  window.dispatchEvent(new Event(change));
  return !memory.has(owner);
}

function subscribe(refresh: () => void) {
  window.addEventListener(change, refresh);
  window.addEventListener("storage", refresh);
  window.addEventListener("pageshow", refresh);
  return () => {
    window.removeEventListener(change, refresh);
    window.removeEventListener("storage", refresh);
    window.removeEventListener("pageshow", refresh);
  };
}

export function useActiveWalk(owner?: string) {
  const value = useSyncExternalStore(subscribe, () => activeWalkSnapshot(owner), () => "");
  return useMemo(() => parseActiveWalk(value), [value]);
}
