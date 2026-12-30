import { afterEach, describe, expect, it, vi } from "vitest";
import { confirmTrialStop } from "../src/components/trial/confirm-trial-stop";
import { findTrialStop } from "../src/components/trial/find-trial-stop";

const stops = [
  { id: "L001", name: "De Burcht", coords: { lat: 52.158986, lng: 4.49243 } },
  { id: "L023", name: "De Waag", coords: { lat: 52.16, lng: 4.4884 } },
];
const owner = "visitor";
const waag = () => ({
  timestamp: Date.now(),
  coords: { latitude: stops[1].coords.lat, longitude: stops[1].coords.lng, accuracy: 10 },
}) as GeolocationPosition;
const locate = (getCurrentPosition: Geolocation["getCurrentPosition"]) => () => ({ getCurrentPosition }) as Geolocation;

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("trial stop search on mobile", () => {
  it("releases the arrival button after an unanswered permission prompt and ignores a late fix", async () => {
    vi.useFakeTimers();
    let later!: PositionCallback;
    const network = vi.fn();
    const result = findTrialStop(stops, locate(ok => { later = ok; }), network, new AbortController().signal);
    await vi.advanceTimersByTimeAsync(12000);
    expect(await result).toBeUndefined();
    later(waag());
    expect(network).not.toHaveBeenCalled();
  });

  it("handles denied or disabled location without a map download", async () => {
    const network = vi.fn();
    for (const get of [() => undefined, () => { throw new Error("blocked"); }, locate((_, fail) => fail?.({} as GeolocationPositionError))]) {
      expect(await findTrialStop(stops, get, network, new AbortController().signal)).toBeUndefined();
    }
    expect(network).not.toHaveBeenCalled();
  });

  it("keeps the direct estimate if the map stalls and ignores a fix after leaving or choosing manually", async () => {
    vi.useFakeTimers();
    const network = () => new Promise<never>(() => {});
    for (const cancel of [true, false]) {
      const request = new AbortController();
      const result = findTrialStop(stops, locate(ok => ok(waag())), network, request.signal);
      await vi.advanceTimersByTimeAsync(500);
      if (cancel) request.abort();
      await vi.advanceTimersByTimeAsync(3000);
      expect(await result).toEqual(cancel ? undefined : { stop: stops[1], onFoot: false, meters: 0 });
    }
  });
});

describe("trial arrival after connection loss", () => {
  const confirm = (signal = new AbortController().signal) => confirmTrialStop(owner, "L023", stops, signal);

  it("reads back the confirmed stop when the submission response was lost", async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(Response.json({ owner, unlockedId: "L023" }));
    vi.stubGlobal("fetch", fetch);
    expect(await confirm()).toEqual({ id: "L023", conflict: false });
    expect(fetch.mock.calls.map(([, options]) => options.method ?? "GET")).toEqual(["POST", "GET"]);
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ owner, id: "L023" });
  });

  it.each([
    [{ owner: "another", unlockedId: "L023" }, "session"],
    [{ owner, unlockedId: null }, "uncertain"],
    [{ owner, unlockedId: "L999" }, "uncertain"],
    [{ owner, unlockedId: "L001" }, { id: "L001", conflict: true }],
  ])("handles the saved account state %j", async (saved, expected) => {
    const fetch = vi.fn().mockResolvedValueOnce(new Response("", { status: 504 }))
      .mockResolvedValueOnce(Response.json(saved));
    vi.stubGlobal("fetch", fetch);
    expect(await confirm()).toEqual(expected);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("does not re-submit or read another account after a conflict or an expired session", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json({ unlockedId: "L001" }, { status: 409 }))
      .mockResolvedValueOnce(new Response("", { status: 401 }))
      .mockResolvedValueOnce(new Response("", { status: 403 }));
    vi.stubGlobal("fetch", fetch);
    expect(await confirm()).toEqual({ id: "L001", conflict: true });
    expect(await confirm()).toEqual("session");
    expect(await confirm()).toEqual("session");
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("cancels the request when leaving the trial", async () => {
    const request = new AbortController();
    const fetch = vi.fn((_, { signal }) => new Promise((_, reject) => signal.addEventListener("abort", reject)));
    vi.stubGlobal("fetch", fetch);
    const result = confirm(request.signal);
    request.abort();
    expect(await result).toBe("uncertain");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
