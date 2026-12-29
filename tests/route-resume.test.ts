import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteSavedRoute, getSavedPosition, getSavedRoutes, markArrived, nextPendingStop,
  resumableRoute, savePosition, saveRoute, setRouteAccount, updateRouteOrder,
} from "../src/lib/saved-routes";
import { optimizeRouteOrder } from "../src/lib/route-engine";

const places = ["L010", "L001", "L029", "L041"].map(id => ({ id }));
const ids = places.map(place => place.id);

describe("saved walk on this phone", () => {
  const active = () => resumableRoute(getSavedRoutes(), getSavedPosition());
  const account = { owner: "alice", sync: false };
  beforeEach(() => {
    const data = new Map<string, string>();
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
      removeItem: (key: string) => data.delete(key),
    });
    setRouteAccount(account);
  });
  afterEach(() => {
    setRouteAccount(null);
    vi.unstubAllGlobals();
  });

  it("remembers a chosen stop by ID before first arrival, even after reordering or switching accounts", () => {
    const route = saveRoute("Walk", ids);
    const other = saveRoute("Different", ["L001", "L023"]);
    markArrived(other.id, "L001");
    const position = { routeId: route.id, stopId: "L029" };
    savePosition(position);
    updateRouteOrder(route.id, [...ids].reverse());
    setRouteAccount({ owner: "bob", sync: false });
    expect(getSavedPosition()).toBeNull();
    expect(getSavedRoutes()).toEqual([]);
    setRouteAccount(account);
    expect(getSavedPosition()).toEqual(position);
    expect(active()).toMatchObject({ id: route.id, arrivedLocationIds: [], locationIds: [...ids].reverse() });
    deleteSavedRoute(other.id);
    expect(active()?.id).toBe(route.id);
    deleteSavedRoute(route.id);
    expect(getSavedPosition()).toBeNull();
    expect(active()).toBeUndefined();
  });

  it("skips for now, wraps past visited stops and finishes only after all arrivals", () => {
    const route = saveRoute("Walk", ids);
    const stopId = nextPendingStop(places, [], "L010");
    expect(stopId).toBe("L001");
    savePosition({ routeId: route.id, stopId });
    for (const id of ["L001", "L029", "L041"]) markArrived(route.id, id);
    const arrived = active()!.arrivedLocationIds;
    expect(arrived).toEqual(["L001", "L029", "L041"]);
    expect(nextPendingStop(places, arrived, "L001")).toBe("L010");
    expect(nextPendingStop(places, arrived, "L041")).toBe("L010");
    expect(nextPendingStop(places, arrived, "L010")).toBeNull();
    expect(nextPendingStop(places.slice(1), arrived, "L010")).toBeNull();
    markArrived(route.id, "L010");
    expect(active()).toBeUndefined();
  });

  it("discards broken bookmarks and can keep walking while storage writes are blocked", () => {
    const route = saveRoute("Walk", ids);
    const position = { routeId: route.id, stopId: null };
    localStorage.setItem("cws:saved-position:v1:alice", "{");
    expect(getSavedPosition()).toBeNull();
    const blocked = () => { throw new Error("storage disabled"); };
    vi.spyOn(localStorage, "setItem").mockImplementation(blocked);
    vi.spyOn(localStorage, "removeItem").mockImplementation(blocked);
    savePosition(position);
    expect(active()).toEqual(route);
    savePosition(null);
    expect(active()).toBeUndefined();
    expect(getSavedRoutes()).toEqual([route]);
  });
});

it("keeps the first requested stop while the walking network loads, or anchors the nearest with GPS", () => {
  const stops = [4, 4.001, 4.003, 3.995].map((lng, i) => ({ id: ids[i], coords: { lat: 52, lng } }));
  expect(optimizeRouteOrder(stops)[0]).toBe(stops[0]);
  expect(optimizeRouteOrder(stops, { lat: 52, lng: 4.0009 })[0]).toBe(stops[1]);
  expect(stops.map(stop => stop.id)).toEqual(ids);
});
