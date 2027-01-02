import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const graph = { date: "2026", nodes: [0, 0, 0, 40], edges: [0, 1] };
const success = () => Response.json(graph);
const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe("walking network after a mobile interruption", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("document", Object.assign(new EventTarget(), { hidden: false }));
    vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new TypeError("offline")).mockImplementation(success));
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each(["online", "visibilitychange", "pageshow"])("retries after %s without reopening the route", async event => {
    const { watchWalkingNetwork } = await import("../src/lib/use-walking-network");
    const publish = vi.fn();
    const stop = watchWalkingNetwork(publish);
    await flush();
    expect(publish).toHaveBeenCalledWith(null);
    if (event === "visibilitychange") document.dispatchEvent(new Event(event));
    else window.dispatchEvent(Object.assign(new Event(event), { persisted: true }));
    await flush();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(publish.mock.lastCall![0].distance(0, 1)).toBeCloseTo(44.508);
    window.dispatchEvent(new Event("online"));
    expect(publish).toHaveBeenCalledTimes(2);
    stop();
  });

  it("recovers a delayed failure once for the planner and map sharing a download", async () => {
    const { watchWalkingNetwork } = await import("../src/lib/use-walking-network");
    const planner = vi.fn(), map = vi.fn();
    const stopPlanner = watchWalkingNetwork(planner);
    const stopMap = watchWalkingNetwork(map);
    window.dispatchEvent(new Event("online"));
    document.dispatchEvent(new Event("visibilitychange"));
    await flush();
    expect(fetch).toHaveBeenCalledTimes(2);
    const restored = planner.mock.lastCall![0];
    expect(restored).toBeTruthy();
    expect(map.mock.lastCall![0]).toBe(restored);
    stopPlanner();
    stopMap();
  });

  it("waits for another wake signal if a retry fails, and ignores a late result after leaving", async () => {
    const { watchWalkingNetwork } = await import("../src/lib/use-walking-network");
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 503 }));
    const publish = vi.fn();
    const stop = watchWalkingNetwork(publish);
    await flush();
    window.dispatchEvent(new Event("online"));
    await flush();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(publish.mock.calls).toEqual([[null], [null]]);
    document.dispatchEvent(new Event("visibilitychange"));
    stop();
    await flush();
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(publish).toHaveBeenCalledTimes(2);
  });

  it("does not fetch when hidden or update a closed route", async () => {
    const { watchWalkingNetwork } = await import("../src/lib/use-walking-network");
    const publish = vi.fn();
    const stop = watchWalkingNetwork(publish);
    await flush();
    Object.assign(document, { hidden: true });
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("online"));
    Object.assign(document, { hidden: false });
    window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: false }));
    stop();
    window.dispatchEvent(new Event("online"));
    await flush();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(publish).toHaveBeenCalledTimes(1);
  });
});
