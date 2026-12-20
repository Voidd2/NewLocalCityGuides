"use client";

import { useMemo, useSyncExternalStore } from "react";
import { isFreshFix, MAX_FIX_AGE_MS } from "./guide-navigation";
import type { GeoPoint } from "./route-engine";

export type GeolocationStatus = "idle" | "requesting" | "granted" | "denied" | "unavailable" | "error";

export interface UserPosition extends GeoPoint {
  accuracy: number;
  timestamp: number;
}

interface Snapshot {
  status: GeolocationStatus;
  position: UserPosition | null;
  errorCode: number | null;
}

const idle: Snapshot = { status: "idle", position: null, errorCode: null };
const serverSnapshot = () => idle;
const RESUME_KEY = "citywalkstories:gps-route";
const RESUME_MS = 15 * 60_000;

// One short-lived opt-in per tab. Never persist coordinates or an itinerary.
function canResume(route: string) {
  try {
    const marker = JSON.parse(sessionStorage.getItem(RESUME_KEY) ?? "null");
    if (marker?.route !== route) return false;
    const remaining = marker.until - Date.now();
    if (remaining > 0 && remaining <= RESUME_MS) return true;
    sessionStorage.removeItem(RESUME_KEY);
  } catch { /* Storage is optional. */ }
  return false;
}

function remember(route: string, enabled: boolean) {
  try {
    if (enabled) sessionStorage.setItem(RESUME_KEY, JSON.stringify({ route, until: Date.now() + RESUME_MS }));
    else if (canResume(route)) sessionStorage.removeItem(RESUME_KEY);
    return true;
  } catch {
    return false;
  }
}

// Own one watch per mounted consumer. No browser APIs run during server rendering.
export function createLocationTracker(resumeKey?: string) {
  const listeners = new Set<() => void>();
  let snapshot = idle;
  let generation = 0;
  let cancelWatch: (() => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pausedAt: number | null = null;
  let restoring = !!resumeKey;
  let retries = 0;
  let rememberedAt = 0;
  let permission: PermissionStatus | undefined;

  function publish(status: GeolocationStatus, position: UserPosition | null = null, errorCode: number | null = null) {
    snapshot = { status, position, errorCode };
    listeners.forEach((listener) => listener());
  }

  function disconnect() {
    // clearWatch doesn't retract callbacks already queued, or pending permission checks.
    generation++;
    clearTimeout(timer);
    permission?.removeEventListener?.("change", permissionChanged);
    permission = undefined;
    cancelWatch?.();
    cancelWatch = undefined;
  }

  function stop(status: GeolocationStatus = "idle", errorCode: number | null = null) {
    disconnect();
    restoring = false;
    pausedAt = null;
    rememberedAt = 0;
    if (resumeKey) remember(resumeKey, false);
    publish(status, null, errorCode);
  }

  function permissionChanged() {
    if (permission?.state === "denied") stop("denied", 1);
    else if (permission?.state === "prompt") stop();
  }

  function pause() {
    if (pausedAt !== null || (snapshot.status !== "granted" && snapshot.status !== "requesting")) return;
    disconnect();
    pausedAt = Date.now();
    publish("requesting");
  }

  function start(errorCode: number | null = null, initialAge = 1_000) {
    disconnect();
    restoring = false;
    pausedAt = null;
    publish("requesting", null, errorCode);
    if (document.hidden) return pause();
    const token = generation;
    const started = Date.now();
    let lastTimestamp = -Infinity;
    let retryPending = false;

    // Keep the watch alive during a brief outage. A fresh fix cancels the retry.
    function failed(code: number) {
      if (token !== generation) return;
      if (code === 1) return stop("denied", 1);
      if (code !== 2 && code !== 3) return stop("error", code);
      if (retryPending) return;
      retryPending = true;
      clearTimeout(timer);
      publish("requesting", null, code);
      const delay = Math.min(3_000 * 2 ** retries++, 30_000);
      timer = setTimeout(() => start(code), delay);
    }

    function received({ coords, timestamp }: GeolocationPosition) {
      if (token !== generation) return;
      if (document.hidden) return pause();
      const fix = { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy, timestamp };
      const now = Date.now();
      if (timestamp <= lastTimestamp || timestamp < started - initialAge || !isFreshFix(fix, now)) return;
      lastTimestamp = timestamp;
      retries = 0;
      retryPending = false;
      clearTimeout(timer);
      // A stationary phone may stop reporting entirely. Request a new fix at expiry.
      timer = setTimeout(() => {
        if (token !== generation) return;
        if (Date.now() - timestamp >= RESUME_MS) stop();
        else start(3);
      }, MAX_FIX_AGE_MS - Math.max(now - timestamp, 0));
      if (resumeKey && (!rememberedAt || now - rememberedAt >= 60_000)) {
        if (remember(resumeKey, true)) rememberedAt = now;
      }
      publish("granted", fix);
    }

    try {
      const provider = navigator.geolocation;
      if (!provider?.watchPosition) return stop("unavailable");
      // Native timeouts don't cover the permission prompt or a stalled provider.
      timer = setTimeout(() => {
        if (errorCode !== null || permission?.state === "granted") failed(3);
        else stop("error", 3);
      }, 30_000);
      const id = provider.watchPosition(received, (error) => failed(error.code), {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 12_000,
      });
      if (token !== generation) provider.clearWatch(id);
      else {
        cancelWatch = () => provider.clearWatch(id);
        void observePermission(token);
      }
    } catch (error) {
      if (error instanceof Error && error.name === "SecurityError") stop("denied", 1);
      else stop("error");
    }
  }

  async function observePermission(token: number) {
    try {
      const current = await navigator.permissions.query({ name: "geolocation" });
      if (token !== generation) return;
      permission = current;
      current.addEventListener?.("change", permissionChanged);
      if (current.state === "denied") stop("denied", 1);
    } catch { /* watchPosition also reports denials on browsers without Permissions. */ }
  }

  async function resume() {
    if (document.hidden || (pausedAt === null && snapshot.status !== "idle")) return;
    // A cached page may return after GPS was turned off or another route was started.
    if ((restoring || rememberedAt) && (!resumeKey || !canResume(resumeKey))) {
      restoring = false;
      if (pausedAt !== null) stop();
      return;
    }
    if (!restoring && pausedAt === null) return;
    if (pausedAt !== null && Date.now() - pausedAt >= RESUME_MS) return stop();
    const token = ++generation;
    pausedAt = null;
    publish("requesting");
    timer = setTimeout(() => stop("error", 3), 10_000);
    let state: PermissionState | undefined;
    try {
      state = (await navigator.permissions.query({ name: "geolocation" })).state;
    } catch { /* Never prompt automatically on a newly mounted route. */ }
    if (token !== generation) return;
    if (state === "denied") return stop("denied", 1);
    if (state === "prompt" || (restoring && (!state || !resumeKey || !canResume(resumeKey)))) return stop();
    start();
  }

  function show() {
    // Mobile OSes may freeze the browser without first emitting a visibility event.
    const fix = snapshot.position;
    if (fix && !isFreshFix(fix)) {
      pause();
      pausedAt = fix.timestamp;
    }
    void resume();
  }

  function visibilityChanged() {
    if (document.hidden) pause();
    else show();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) {
      document.addEventListener("visibilitychange", visibilityChanged);
      window.addEventListener("pagehide", pause);
      window.addEventListener("pageshow", show);
      window.addEventListener("focus", show);
      show();
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size) return;
      document.removeEventListener("visibilitychange", visibilityChanged);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", show);
      window.removeEventListener("focus", show);
      disconnect();
      pausedAt = null;
      snapshot = idle;
    };
  }

  return {
    subscribe,
    getSnapshot: () => snapshot,
    requestLocation: () => {
      retries = 0;
      // A phone can report a recent GPS sample taken just before the user tapped.
      // Resume and retry still require a new reading after an interruption.
      start(null, 5_000);
    },
    disableLocation: () => stop(),
  };
}

export function useGeolocation({ resumeKey }: { resumeKey?: string } = {}) {
  const tracker = useMemo(() => createLocationTracker(resumeKey), [resumeKey]);
  const state = useSyncExternalStore(tracker.subscribe, tracker.getSnapshot, serverSnapshot);
  return {
    ...state,
    enabled: state.status === "granted" || state.status === "requesting",
    requestLocation: tracker.requestLocation,
    stopWatching: tracker.disableLocation,
    disableLocation: tracker.disableLocation,
  };
}
