import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_FIX_AGE_MS, nearbyCandidate } from "../src/lib/guide-navigation";
import { createLocationTracker } from "../src/lib/use-geolocation";

function browser() {
  const page = Object.assign(new EventTarget(), { hidden: false });
  const permission = Object.assign(new EventTarget(), { state: "granted" as PermissionState });
  const query = vi.fn(async () => permission);
  const storage = new Map<string, string>();
  const clearWatch = vi.fn();
  const watchPosition = vi.fn((success: PositionCallback, failure: PositionErrorCallback, options: PositionOptions) => {
    return watches.push({ success, failure, options }) - 1;
  });
  const watches: { success: PositionCallback; failure: PositionErrorCallback; options: PositionOptions }[] = [];
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("navigator", { geolocation: { watchPosition, clearWatch }, permissions: { query } });
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });

  function mount(resumeKey?: string) {
    const tracker = createLocationTracker(resumeKey);
    const unmount = tracker.subscribe(() => {});
    return { ...tracker, unmount };
  }
  function fix(index: number, timestamp = Date.now(), lat = 52.158, accuracy = 8) {
    const coords = { latitude: lat, longitude: 4.491, accuracy };
    watches[index].success({ coords, timestamp } as GeolocationPosition);
  }
  function fail(index: number, code: number) {
    watches[index].failure({ code } as GeolocationPositionError);
  }
  function hide(hidden: boolean) {
    page.hidden = hidden;
    page.dispatchEvent(new Event("visibilitychange"));
  }
  return { mount, fix, fail, hide, watches, clearWatch, watchPosition, storage, permission, query };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-20T13:00:00Z"));
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("live geolocation", () => {
  it("uses a recent fix at the first tap but still expires it from measurement time", () => {
    const b = browser();
    const gps = b.mount();
    gps.requestLocation();
    b.fix(0, Date.now() - 6_000);
    expect(gps.getSnapshot().position).toBeNull();
    b.fix(0, Date.now() - 2_000);
    expect(gps.getSnapshot().status).toBe("granted");
    vi.advanceTimersByTime(MAX_FIX_AGE_MS - 2_000);
    expect(gps.getSnapshot().position).toBeNull();
  });

  it("only starts on request, releases watch zero and ignores callbacks queued before stop", () => {
    const b = browser();
    const gps = b.mount();
    expect(b.watches).toHaveLength(0);
    expect(b.query).not.toHaveBeenCalled();
    gps.requestLocation();
    expect(b.watches[0].options).toMatchObject({ maximumAge: 0, enableHighAccuracy: true });
    b.fix(0);
    expect(gps.getSnapshot().status).toBe("granted");
    expect(b.storage.size).toBe(0);
    gps.disableLocation();
    expect(b.clearWatch).toHaveBeenCalledWith(0);
    b.fix(0);
    b.fail(0, 1);
    expect(gps.getSnapshot()).toEqual({ status: "idle", position: null, errorCode: null });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("rejects stale, impossible and out-of-order fixes and expires a stationary position", () => {
    const b = browser();
    const gps = b.mount();
    gps.requestLocation();
    const now = Date.now();
    b.fix(0, now - MAX_FIX_AGE_MS);
    b.fix(0, now + 30_000);
    b.fix(0, now, NaN);
    b.fix(0, now, 91);
    b.fix(0, now, 52.158, -1);
    expect(gps.getSnapshot().position).toBeNull();
    b.fix(0);
    const position = gps.getSnapshot().position!;
    b.fix(0, now - 1, 52.159);
    expect(gps.getSnapshot().position).toEqual(position);
    vi.advanceTimersByTime(MAX_FIX_AGE_MS);
    expect(gps.getSnapshot()).toMatchObject({ status: "requesting", position: null, errorCode: 3 });
    expect(nearbyCandidate([{ id: "stop", coords: position }], position)).toBeNull();
    expect(b.watches).toHaveLength(2);
    b.fix(0);
    expect(gps.getSnapshot().position).toBeNull();
    b.fix(1);
    expect(gps.getSnapshot().position?.timestamp).toBe(Date.now());
  });

  it.each([2, 3])("recovers from temporary error %i and cancels redundant retries", (code) => {
    const b = browser();
    const gps = b.mount();
    gps.requestLocation();
    b.fix(0);
    b.fail(0, code);
    expect(gps.getSnapshot()).toMatchObject({ status: "requesting", errorCode: code, position: null });
    vi.advanceTimersByTime(500);
    b.fix(0);
    vi.advanceTimersByTime(4_000);
    expect(b.watches).toHaveLength(1);
    expect(gps.getSnapshot()).toMatchObject({ status: "granted", errorCode: null });
    b.fail(0, code);
    vi.advanceTimersByTime(3_000);
    expect(b.watches).toHaveLength(2);
    expect(b.clearWatch).toHaveBeenCalledWith(0);
    b.fail(1, code);
    gps.disableLocation();
    vi.advanceTimersByTime(60_000);
    expect(b.watches).toHaveLength(2);
  });

  it("drops the last pin while hidden, recovers once and cleans up on unmount", async () => {
    const b = browser();
    const gps = b.mount();
    gps.requestLocation();
    b.fix(0);
    b.hide(true);
    window.dispatchEvent(new Event("pagehide"));
    expect(b.clearWatch).toHaveBeenCalledTimes(1);
    expect(gps.getSnapshot().position).toBeNull();
    vi.advanceTimersByTime(60_000);
    expect(b.watches).toHaveLength(1);
    b.hide(false);
    window.dispatchEvent(new Event("pageshow"));
    await vi.advanceTimersByTimeAsync(0);
    expect(b.watches).toHaveLength(2);
    b.fix(1, Date.now() - 3_000);
    expect(gps.getSnapshot().position).toBeNull();
    b.fix(1);
    expect(gps.getSnapshot().status).toBe("granted");
    gps.unmount();
    expect(b.clearWatch).toHaveBeenLastCalledWith(1);
    window.dispatchEvent(new Event("pageshow"));
    b.fix(1);
    expect(gps.getSnapshot().position).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does not restore a watch if the visitor taps stop while a permission check is pending", async () => {
    const b = browser();
    const gps = b.mount();
    gps.requestLocation();
    window.dispatchEvent(new Event("pagehide"));
    window.dispatchEvent(new Event("pageshow"));
    gps.disableLocation();
    await vi.advanceTimersByTimeAsync(0);
    expect(b.watches).toHaveLength(1);
    expect(gps.getSnapshot().status).toBe("idle");
  });

  it("recovers from a frozen page without relying on a visibility event", async () => {
    const b = browser();
    const gps = b.mount("route-a");
    gps.requestLocation();
    b.fix(0);
    window.dispatchEvent(new Event("pagehide"));
    expect(gps.getSnapshot().position).toBeNull();
    window.dispatchEvent(new Event("pageshow"));
    await vi.advanceTimersByTimeAsync(0);
    expect(b.watches).toHaveLength(2);
    b.fix(1);
    window.dispatchEvent(new Event("pagehide"));
    b.storage.clear();
    window.dispatchEvent(new Event("pageshow"));
    await vi.advanceTimersByTimeAsync(0);
    expect(gps.getSnapshot().status).toBe("idle");
    expect(b.watches).toHaveLength(2);
  });

  it("drops suspended readings on focus even when the OS skipped all hide events and timers", async () => {
    const b = browser();
    const gps = b.mount();
    gps.requestLocation();
    b.fix(0);
    vi.setSystemTime(Date.now() + 40_000);
    window.dispatchEvent(new Event("focus"));
    expect(gps.getSnapshot().position).toBeNull();
    await vi.advanceTimersByTimeAsync(0);
    expect(b.watches).toHaveLength(2);
    b.fix(1);
    vi.setSystemTime(Date.now() + 16 * 60_000);
    window.dispatchEvent(new Event("focus"));
    expect(gps.getSnapshot().status).toBe("idle");
    expect(b.watches).toHaveLength(2);
  });

  it("requires a fresh tap after a long pause even without route storage", async () => {
    const b = browser();
    const gps = b.mount();
    gps.requestLocation();
    b.fix(0);
    b.hide(true);
    vi.advanceTimersByTime(15 * 60_000);
    b.hide(false);
    await vi.advanceTimersByTimeAsync(0);
    expect(gps.getSnapshot().status).toBe("idle");
    expect(b.watches).toHaveLength(1);
  });

  it("keeps denied and unavailable states terminal until a new explicit request", async () => {
    const b = browser();
    const gps = b.mount();
    b.watchPosition.mockImplementationOnce(() => { throw new DOMException("blocked", "SecurityError"); });
    gps.requestLocation();
    expect(gps.getSnapshot().status).toBe("denied");
    gps.requestLocation();
    b.fail(0, 1);
    b.hide(true);
    b.hide(false);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(b.watches).toHaveLength(1);
    expect(gps.getSnapshot()).toEqual({ status: "denied", position: null, errorCode: 1 });
  });

  it("restores only the same active route with permission and never writes GPS data", async () => {
    const b = browser();
    const gps = b.mount("route-a");
    gps.requestLocation();
    expect(b.storage.size).toBe(0);
    b.fix(0);
    const marker = JSON.parse([...b.storage.values()][0]);
    expect(marker).toEqual({ route: "route-a", until: Date.now() + 15 * 60_000 });
    gps.unmount();
    b.mount("route-b").unmount();
    expect(b.watches).toHaveLength(1);
    const resumed = b.mount("route-a");
    await vi.advanceTimersByTimeAsync(0);
    expect(b.watches).toHaveLength(2);
    expect(resumed.getSnapshot().position).toBeNull();
    b.fix(1);
    b.permission.state = "denied";
    b.permission.dispatchEvent(new Event("change"));
    expect(resumed.getSnapshot()).toEqual({ status: "denied", position: null, errorCode: 1 });
    expect(b.storage.size).toBe(0);
  });

  it.each(["prompt", "denied", "unavailable", "expired", "stopped"])("prevents automatic reactivation when %s", async (reason) => {
    const b = browser();
    const gps = b.mount("a");
    gps.requestLocation();
    b.fix(0);
    if (reason === "stopped") gps.disableLocation();
    gps.unmount();
    if (reason === "expired") vi.advanceTimersByTime(15 * 60_000);
    if (reason === "unavailable") b.query.mockRejectedValue(new Error("unsupported"));
    if (reason === "prompt" || reason === "denied") b.permission.state = reason;
    const next = b.mount("a");
    await vi.advanceTimersByTimeAsync(0);
    expect(b.watches).toHaveLength(1);
    expect(next.getSnapshot().position).toBeNull();
    expect(b.storage.size).toBe(0);
  });

  it("degrades gracefully without storage, permission queries or a location provider", async () => {
    const b = browser();
    vi.stubGlobal("sessionStorage", undefined);
    b.query.mockRejectedValue(new Error("unsupported"));
    const gps = b.mount("a");
    gps.requestLocation();
    b.fix(0);
    expect(gps.getSnapshot().status).toBe("granted");
    b.fail(0, 1);
    expect(gps.getSnapshot().status).toBe("denied");
    vi.stubGlobal("navigator", {});
    gps.requestLocation();
    expect(gps.getSnapshot()).toEqual({ status: "unavailable", position: null, errorCode: null });
    await vi.advanceTimersByTimeAsync(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});
