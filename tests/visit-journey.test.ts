import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ticketOrder } from "../src/data/affiliate-offers";
import { entrances, journeyUrl, timeLabel, visitJourney, type Timetable } from "../src/lib/visit-journey";
import { WalkingNetwork } from "../src/lib/walking-network";

const graph = new WalkingNetwork(JSON.parse(readFileSync("public/routing/leiden.json", "utf8")));
const timetables: Timetable[] = JSON.parse(readFileSync("public/routing/leiden-bus.json", "utf8"));
const from = entrances.L001.coords;
const to = entrances.L029.coords;
const holiday = new Date("2026-12-22T09:00:00Z");

describe("routes to Leiden museums and ticket entrances", () => {
  it("covers the ticket shelf and routes to entrances rather than building centres", () => {
    for (const id of ticketOrder) {
      expect(graph.snap(entrances[id].coords), id).toBeGreaterThanOrEqual(0);
    }
    expect(entrances.L041.address).toBe("Blauwpoortsbrug 1");
    expect(entrances.L032.coords).toEqual(entrances.L010.coords);
    expect(entrances.L029.address).toBe("Darwinweg 2");
    expect(entrances.L030.address).toContain("Museumcafé Pieter");
  });

  it("asks the selected app to determine the departure point unless a known landmark was chosen", () => {
    for (const app of ["google", "apple"] as const) {
      const url = new URL(journeyUrl(to, app, "transit"));
      expect(url.searchParams.get("destination")).toBe("52.164899,4.473367");
      const apple = app === "apple";
      expect(url.searchParams.get(apple ? "mode" : "travelmode")).toBe("transit");
      if (apple) expect(url.searchParams.get("transit-preferences")).toBe("bus");
      const start = apple ? "source" : "origin";
      expect(url.searchParams.has(start)).toBe(false);
      expect(journeyUrl(to, app, "transit", "52.11,4.4")).toEqual(url.href);
      expect(journeyUrl(to, app, "transit", "__proto__")).toEqual(url.href);
      const manual = new URL(journeyUrl(to, app, "walking", "L001"));
      expect(manual.searchParams.get(start)).toBe([from.lat, from.lng].join(","));
      expect(manual.searchParams.has("transit-preferences")).toBe(false);
    }
  });

  it("uses only the correct service date and preserves passenger stop order in the local export", () => {
    expect(timetables.length).toBeGreaterThan(0);
    for (const frame of timetables) {
      expect(frame.stops.some(([name]) => name.includes("Naturalis"))).toBe(true);
      expect(frame.routes.every(([line, code, calls, runs]) => line && code && calls.length > 1 &&
        calls.every(([stop, , , , sequence], i) => frame.stops[stop] && sequence > (calls[i - 1]?.[4] ?? 0)) &&
        runs.every(([time, number, bits], i) => number > 0 && frame.days[bits] && time >= (runs[i - 1]?.[0] ?? 0)),
      )).toBe(true);
    }
  });

  it("compares the real walking network with direct scheduled buses from the Burcht to Naturalis", () => {
    const journey = visitJourney(from, to, graph, timetables, holiday)!;
    expect(journey.walk).toBeGreaterThan(15);
    expect(journey.bus).toMatchObject({
      serviceDay: "2026-12-22", board: { name: "Breestraat" }, line: "1", number: 1016,
      boardIndex: 19, lineCode: "z091", leaves: 615, arrives: 621,
    });
    expect(timeLabel(journey.bus!.leaves)).toBe("10:15");
    expect(journey.bus!.before + journey.bus!.after).toBeLessThan(journey.walk);
  });

  it("switches to the newer timetable after the holidays and includes the actual discharge stop", () => {
    const journey = visitJourney(entrances.station.coords, to, graph, timetables, new Date("2027-01-05T10:00:00Z"));
    expect(journey?.bus).toMatchObject({
      serviceDay: "2027-01-05", exit: { name: "Darwinweg/Naturalis" }, line: "9", leaves: 675, arrives: 677,
    });
  });

  it("does not invent a bus outside coverage or when service data has expired", () => {
    expect(visitJourney({ lat: 51, lng: 1 }, to, graph, timetables, holiday)).toBeNull();
    expect(visitJourney(from, to, graph, timetables, new Date("2028-07-12T10:00:00Z"))?.bus).toBeUndefined();
    expect(visitJourney(from, to, graph, [], holiday)?.bus).toBeUndefined();
    expect(visitJourney(from, from, graph, timetables, holiday)?.bus).toBeUndefined();
  });
});
