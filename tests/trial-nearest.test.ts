import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { selectedFilmIds } from "../src/data/film-selection";
import { locations } from "../src/data/locations";
import { haversineMeters } from "../src/lib/route-engine";
import { nearestTrialStop } from "../src/lib/trial-nearest";
import { WalkingNetwork } from "../src/lib/walking-network";

const network = new WalkingNetwork(JSON.parse(readFileSync("public/routing/leiden.json", "utf8")));
const stops = locations.flatMap(({ id, name, coords }) =>
  coords && selectedFilmIds.includes(id) ? [{ id, name, coords }] : [],
);

describe("nearest trial film in Leiden", () => {
  it("chooses the film at the visitor's location at De Waag and every other film pin", () => {
    expect(stops.map(stop => stop.id)).toContain("L023");
    for (const stop of stops) {
      expect(nearestTrialStop(stops, stop.coords, network)).toEqual({ stop, meters: 0, onFoot: true });
    }
  });

  it("prefers the shorter walk from the Jean Pesijnhofje even though Pieterskerk is closer in a straight line", () => {
    const origin = { lat: 52.157194, lng: 4.487281 };
    const direct = nearestTrialStop(stops, origin)!;
    const walking = nearestTrialStop(stops, origin, network)!;
    expect(direct).toMatchObject({ stop: { id: "L006" }, onFoot: false });
    expect(direct.meters).toBeCloseTo(haversineMeters(origin, direct.stop.coords));
    expect(walking).toMatchObject({ stop: { id: "L010" }, onFoot: true });
    expect(walking.meters).toBeLessThan(nearestTrialStop([direct.stop], origin, network)!.meters);
    const start = network.snap(origin);
    const end = network.snap(walking.stop.coords);
    expect(walking.meters).toBeCloseTo(network.path([origin, walking.stop.coords])!.meters
      + haversineMeters(origin, network.point(start))
      + haversineMeters(walking.stop.coords, network.point(end)));
  });

  it("suggests Molen De Valk from Leiden Centraal and still works with a smaller release", () => {
    const origin = { lat: 52.16618, lng: 4.48217 };
    const choice = nearestTrialStop(stops, origin, network)!;
    expect(choice).toMatchObject({ stop: { id: "L015" }, onFoot: true });
    expect(choice.meters).toBeGreaterThan(300);
    expect(choice.meters).toBeLessThan(650);
    const partial = stops.filter(stop => stop.id !== choice.stop.id);
    expect(partial).toContain(nearestTrialStop(partial, origin, network)?.stop);
    expect(nearestTrialStop([], origin, network)).toBeUndefined();
  });

  it("labels distances as straight-line when off the graph or when all paths are disconnected", () => {
    const outside = { lat: 52.3, lng: 4.7 };
    expect(nearestTrialStop(stops, outside, network)).toEqual(nearestTrialStop(stops, outside));
    const isolated = new WalkingNetwork({ date: "test", nodes: [0, 0, 10, 10], edges: [] });
    const stop = { id: "L023", name: "De Waag", coords: isolated.point(1) };
    const origin = isolated.point(0);
    expect(nearestTrialStop([stop], origin, isolated)).toEqual({
      stop, meters: haversineMeters(origin, stop.coords), onFoot: false,
    });
  });
});
