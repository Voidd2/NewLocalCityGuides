import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { WalkingNetwork } from "../src/lib/walking-network";
import { fishStopOpen, planWalk } from "../src/lib/walk-planner";
import { discoverPlaces } from "../src/lib/discovery";
import { locations } from "../src/data/locations";
import { haversineMeters } from "../src/lib/route-engine";
import { getRoutePlaceById } from "../src/lib/route-places";
import { schaapsvisLocations } from "../src/data/schaapsvis";

const data = JSON.parse(readFileSync("public/routing/leiden.json", "utf8"));
const graph = new WalkingNetwork(data);
const now = new Date("2026-12-19T10:00:00Z");
const base = { start: "L023", minutes: 60, loop: true, fish: false, now } as const;
const pin = (id: string) => getRoutePlaceById(id)!.coords!;

describe("Leiden walking graph", () => {
  it("follows connected walkable edges around a gap and restarts a partial search", () => {
    const g = new WalkingNetwork({
      date: "2026",
      nodes: [0, 0, 0, 40, 8, 40, 8, 0, 20, 0],
      edges: [0, 1, 1, 2, 2, 3],
    });
    expect(g.distance(0, 1)).toBeCloseTo(44.508);
    expect(g.distance(0, 3)).toBeGreaterThan(90);
    expect(g.distance(3, 0)).toEqual(g.distance(0, 3));
    expect(g.path([g.point(0), g.point(3)])?.points).toEqual([0, 1, 2, 3].map((i) => g.point(i)));
    expect(g.path([g.point(1), g.point(4)])).toBeNull();
  });
  it("has a route from every mapped place in the directory, including every historical stop", () => {
    const from = discoverPlaces("nl", now).filter((p) => p.coords);
    expect(from.filter((p) => p.id.startsWith("L"))).toHaveLength(44);
    const waag = graph.snap(pin("L023"));
    for (const place of from) {
      const id = graph.snap(place.coords!);
      expect(id, place.name).toBeGreaterThanOrEqual(0);
      expect(graph.distance(waag, id), place.name).toBeLessThan(6000);
      expect(haversineMeters(place.coords!, graph.point(id)), place.name).toBeLessThan(50);
    }
  });
  it("begins on the selected stop and avoids duplicate stories at the same doorway", () => {
    for (const place of locations) {
      const walk = planWalk(graph, { ...base, start: place.id })!;
      expect(walk.ids[0]).toBe(place.id);
      expect(walk.ids.length).toBeGreaterThanOrEqual(2);
      expect(new Set(walk.ids).size).toEqual(walk.ids.length);
      expect(walk.ids.filter((id) => ["L007", "L030"].includes(id)).length).toBeLessThan(2);
      expect(walk.ids.filter((id) => ["L014", "L010"].includes(id)).length).toBeLessThan(2);
      expect(walk.meters).toBeGreaterThan(0);
    }
  }, 30000);
  it("keeps the complete Leiden circuit from every featured start, including when walking with children", () => {
    const ids = [
      "L023", "L002", "L001", "L019", "L003", "L031", "L006",
      "L010", "L039", "L016", "L017", "L015", "L024",
    ];
    const standard = { ...base, minutes: 0 };
    for (const [index, start] of ids.entries()) {
      const expected = [...ids.slice(index), ...ids.slice(0, index)];
      const walk = planWalk(graph, { ...standard, start })!;
      expect(walk.ids).toEqual(expected);
      expect(walk.meters).toBeCloseTo(graph.path([...expected.map(pin), pin(start)])!.meters);
      expect(planWalk(graph, { ...standard, start: pin(start), family: true })!.ids).toEqual(expected);
    }
    const fromStation = planWalk(graph, { ...standard, start: { lat: 52.16618, lng: 4.48217 } })!;
    expect(fromStation.ids[0]).toBe("L015");
    expect(new Set(fromStation.ids)).toEqual(new Set(ids));
    expect(fromStation.approach).toBeGreaterThan(300);
    for (const start of ["L029", "S060", "S061", "S032", "S097"]) {
      const walk = planWalk(graph, { ...standard, start })!;
      expect(walk.ids[0]).toBe(start);
      expect(walk.ids).toEqual(expect.arrayContaining(ids));
      expect(walk.stories).toBe(start === "L029" ? 14 : 13);
    }
    expect(planWalk(graph, { ...standard, excluded: ids })!.ids.every((id) => !ids.includes(id))).toBe(true);
    for (const minutes of [30, 60, 90, 120]) {
      const short = planWalk(graph, { ...standard, minutes })!;
      expect(short.ids.every((id) => ids.includes(id))).toBe(true);
      expect(short.ids).toEqual(expect.arrayContaining(["L023", "L001", "L003"]));
      expect(short.duration).toBeLessThanOrEqual(minutes);
    }
  });
  it("maps GPS at the Waag to the Waag and approaches via a street when further away", () => {
    const a = planWalk(graph, { ...base, start: pin("L023") })!;
    expect(a.ids[0]).toEqual("L023");
    expect(a.duration).toBeLessThanOrEqual(60);
    const loop = graph.path([...a.ids.map(pin), pin("L023")])!;
    expect(loop.points[0]).toEqual(loop.points.at(-1));
    expect(loop.meters).toBeCloseTo(a.meters);
    expect(loop.points.length).toBeGreaterThan(60);
    expect(planWalk(graph, { ...base, start: { lng: 4.481, lat: 52.166 } })!.approach).toBeGreaterThan(75);
    expect(planWalk(graph, { ...base, start: { lat: 52.37, lng: 4.89 } })).toBeNull();
    expect(planWalk(graph, { ...base, start: { lat: NaN, lng: 4.89 } })).toBeNull();
  });
  it("changes with time budget and saved places, and counts the last leg only on loops", () => {
    for (const minutes of [30, 60, 90, 120]) {
      const route = planWalk(graph, { ...base, minutes, loop: false })!;
      expect(route.duration).toBeLessThanOrEqual(minutes);
      expect(route.meters).toBeCloseTo(graph.path(route.ids.map(pin))!.meters);
    }
    const a = planWalk(graph, base)!;
    const favourite = planWalk(graph, { ...base, favourites: ["L026"] })!;
    expect(favourite.ids).toContain("L026");
    expect(favourite.ids).not.toEqual(a.ids);
  });
  it("anchors custom ordering at the closest accessible stop", () => {
    const subset = ["L025", "L023", "L018", "L002"].map((id) => getRoutePlaceById(id)!);
    const order = graph.order(subset, pin("L023"))!;
    expect(order[0].id).toBe("L023");
    expect(new Set(order)).toEqual(new Set(subset));
    expect(graph.order(subset)![0].id).toBe("L025");
  });
});

describe("Optional fish stop, Europe/Amsterdam", () => {
  it("offers a stop only when the expected visit fits the opening hours", () => {
    const before = planWalk(graph, base)!;
    expect(before.offer?.id).toBe("S032");
    expect(before.ids).not.toContain("S032");
    const after = planWalk(graph, { ...base, fish: true })!;
    expect(after.ids.slice(0, 2)).toEqual(["L023", "S032"]);
    expect(after.duration - before.duration).toBe(10);
    expect(after.ids.filter((id) => id.startsWith("L"))).toEqual(before.ids);
    for (const [date, id] of [
      ["2026-12-16T10:00Z", "S031"],
      ["2026-12-15T10:00Z", "S030"],
      ["2026-12-20T10:00Z", undefined],
      ["2026-12-19T15:52Z", undefined],
    ] as const) {
      expect(planWalk(graph, { ...base, fish: true, now: new Date(date) })?.offer?.id).toBe(id);
    }
  });
  it("applies summer time and different shop and market hours", () => {
    expect(fishStopOpen(schaapsvisLocations.wednesday.id, new Date("2026-07-08T06:29Z"))).toBe(false);
    expect(fishStopOpen("S031", new Date("2026-07-08T06:30Z"))).toBe(true);
    expect(fishStopOpen("S030", new Date("2026-07-08T06:30Z"))).toBe(false);
    expect(fishStopOpen("S030", new Date("2026-07-08T15:30Z"))).toBe(true);
    expect(fishStopOpen("S031", new Date("2026-07-08T15:30Z"))).toBe(false);
  });
});
