import { readFileSync } from "node:fs";
import { PbfWriter } from "pbf";
import { afterEach, describe, expect, it, vi } from "vitest";
import { busDepartures, extractDepartures } from "../src/lib/bus-feed";
import { liveDeparture, watchDepartures, type LiveFeed } from "../src/lib/live-departure";
import type { Timetable } from "../src/lib/visit-journey";

const now = Date.parse("2026-12-21T21:40:00Z");
const trip = { serviceDay: "2026-12-21", lineCode: "z094", number: 1072, boardIndex: 16, leaves: 1366 };
const id = "2026-12-21:QBUZZ:z094:1072";
const endpoint = "https://citywalkstories.com/api/bus-departures";
const frames: Timetable[] = JSON.parse(readFileSync("public/routing/leiden-bus.json", "utf8"));

// Synthetic GTFS-RT frame with the OVapi naming convention.
function fixture(status = 0, skipped = false, delay = 120) {
  const writer = new PbfWriter();
  writer.writeMessage(1, (_, header) => header.writeVarintField(3, now / 1000), null);
  for (const key of [id.replace("QBUZZ", "OTHER"), id.replace("z094", "z999"), id.replace("-21:", "-22:"), id]) {
    writer.writeMessage(2, (_, entity) => {
      entity.writeStringField(1, key);
      entity.writeMessage(3, (_, update) => {
        update.writeMessage(1, (_, descriptor) => descriptor.writeVarintField(4, status), null);
        update.writeMessage(2, (_, event) => {
          event.writeVarintField(1, 16);
          event.writeVarintField(5, skipped ? 1 : 0);
          event.writeMessage(3, (_, departure) => {
            departure.writeVarintField(1, delay);
            departure.writeVarintField(2, now / 1000 + 360 + delay);
          }, null);
        }, null);
      }, null);
    }, null);
  }
  return writer.finish().slice().buffer;
}

describe("Leiden live bus departures", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each([["z094", 1072, 16], ["z056", 2065, 18]] as const)(
    "keeps the GTFS sequence for Breestraat on %s including prior timing points", (lineCode, number, sequence) => {
      const frame = frames.find(frame => trip.serviceDay >= frame.start && trip.serviceDay < frame.until)!;
      const day = (Date.parse(trip.serviceDay) - Date.parse(frame.start)) / 86400000;
      const route = frame.routes.find(([, code,, runs]) => code === lineCode &&
        runs.some(([, n, bits]) => n === number && frame.days[bits][day] === "1"))!;
      expect(route[2].find(([stop]) => frame.stops[stop][0] === "Breestraat")?.[4]).toBe(sequence);
    },
  );

  it("extracts only local lines and matches the exact trip, operating day, sequence and scheduled time", () => {
    const data = extractDepartures(fixture());
    expect(Object.keys(data.trips)).toEqual([id]);
    expect(liveDeparture(data, trip, now)).toEqual({ kind: "expected", expected: "22:48", updated: "22:40", delaySeconds: 120 });
    expect(liveDeparture(extractDepartures(fixture(0, false, -60)), trip, now)?.kind).toBe("expected");
    for (const mismatch of [{ serviceDay: "2026-12-22" }, { boardIndex: 15 }, { number: 1071 }, { lineCode: "z095" }, { leaves: 1367 }]) {
      expect(liveDeparture(data, { ...trip, ...mismatch }, now)).toBeNull();
    }
    expect(liveDeparture(data, trip, now + 151_000)).toBeNull();
    expect(liveDeparture(data, trip, now - 60_000)).toBeNull();
  });

  it("reports cancellation and a skipped stop only on the matching run", () => {
    expect(liveDeparture(extractDepartures(fixture(3)), trip, now)?.kind).toBe("cancelled");
    expect(liveDeparture(extractDepartures(fixture(0, true)), trip, now)?.kind).toBe("skipped");
    expect(liveDeparture(extractDepartures(fixture(1)), trip, now)).toBeNull();
  });

  it("refreshes on return from Maps, drops stale data and stops polling after closing", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const page = Object.assign(new EventTarget(), { hidden: false });
    const tab = new EventTarget();
    const initial = extractDepartures(fixture());
    const network = vi.fn().mockResolvedValueOnce(Response.json(initial)).mockRejectedValue(new Error("offline"));
    vi.stubGlobal("document", page);
    vi.stubGlobal("window", tab);
    vi.stubGlobal("fetch", network);
    const render = vi.fn<(feed: LiveFeed | null | undefined) => boolean>(() => true);
    const close = watchDepartures(render);
    await vi.advanceTimersByTimeAsync(1);
    expect(network).toHaveBeenCalledWith("/api/bus-departures", expect.objectContaining({ credentials: "omit", cache: "no-store" }));
    expect(render).toHaveBeenLastCalledWith(initial);
    page.hidden = true;
    page.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(180_000);
    expect(network).toHaveBeenCalledTimes(1);
    page.hidden = false;
    page.dispatchEvent(new Event("visibilitychange"));
    expect(render).toHaveBeenLastCalledWith(undefined);
    await vi.advanceTimersByTimeAsync(1);
    expect(render).toHaveBeenLastCalledWith(null);
    expect(network).toHaveBeenCalledTimes(2);
    tab.dispatchEvent(new Event("online"));
    await vi.advanceTimersByTimeAsync(1);
    expect(network).toHaveBeenCalledTimes(3);
    close();
    tab.dispatchEvent(new Event("online"));
    page.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(90_000);
    expect(network).toHaveBeenCalledTimes(3);
  });

  it("avoids a live feed request when there is no suitable bus and aborts a pending request on a new origin", async () => {
    vi.useFakeTimers();
    const page = Object.assign(new EventTarget(), { hidden: false });
    vi.stubGlobal("document", page);
    vi.stubGlobal("window", new EventTarget());
    const network = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", network);
    const close = watchDepartures(() => false);
    await vi.advanceTimersByTimeAsync(90_000);
    expect(network).not.toHaveBeenCalled();
    close();
    const stop = watchDepartures(() => true);
    const request = vi.mocked(fetch).mock.calls[0][1]!.signal!;
    expect(request.aborted).toBe(false);
    stop();
    expect(request.aborted).toBe(true);
  });

  it("does not accept parameters, leaks no cookies, caches one source request and falls back on failure", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const network = vi.fn().mockResolvedValueOnce(new Response(fixture())).mockRejectedValueOnce(new Error("down"));
    vi.stubGlobal("fetch", network);
    expect((await busDepartures(new Request(endpoint + "?stop=any"))).status).toBe(400);
    expect((await busDepartures(new Request(endpoint, { method: "POST" }))).status).toBe(405);
    expect(network).not.toHaveBeenCalled();
    let cached: Response | undefined;
    const edge = {
      match: async () => cached,
      put: async (key: Request, response: Response) => {
        expect(key.headers.has("cookie")).toBe(false);
        expect(response.headers.get("cache-control")).toContain("s-maxage=60");
        cached = new Response(response.body, { headers: { "Cache-Control": "public, max-age=14400" } });
      },
    } as Cache;
    const response = await busDepartures(new Request(endpoint, { headers: { Cookie: "example=1" } }), edge);
    expect(liveDeparture(await response.json(), trip, now)?.kind).toBe("expected");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(cached).toBeDefined();
    const hit = await busDepartures(new Request(endpoint), edge);
    expect(hit.headers.get("cache-control")).toBe("private, no-store");
    expect(liveDeparture(await hit.json(), trip, now)?.kind).toBe("expected");
    await busDepartures(new Request(endpoint));
    expect(network).toHaveBeenCalledTimes(1);
    const [url, options] = network.mock.calls[0];
    expect(options).toMatchObject({ redirect: "manual", cache: "no-store" });
    expect(url).toBe("https://gtfs.ovapi.nl/nl/tripUpdates.pb");
    expect(Object.keys(options.headers).sort()).toEqual(["Accept-Encoding", "If-Modified-Since", "User-Agent"]);
    vi.setSystemTime(now + 61_000);
    expect(await (await busDepartures(new Request(endpoint))).json()).toBeNull();
  });
});
