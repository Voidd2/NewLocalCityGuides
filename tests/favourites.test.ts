import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { favouriteSnapshot, toggleFavourite, hasLegacyFavourites, importFavourites, subscribeFavourites } from "../src/lib/favourites";

describe("saved places on a shared phone", () => {
  const values = new Map<string, string>();
  beforeEach(() => {
    values.clear();
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => values.get(key),
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the list and planner independent for each account and the guest", () => {
    const notify = vi.fn();
    const unsubscribe = subscribeFavourites(notify);
    toggleFavourite("one", "L023");
    toggleFavourite("two", "S002");
    expect(favouriteSnapshot("one")).toBe("L023");
    expect(favouriteSnapshot("two")).toBe("S002");
    expect(favouriteSnapshot()).toBe("");
    unsubscribe();
    toggleFavourite("two", "S002");
    expect(favouriteSnapshot("two")).toBe("");
    expect(notify).toHaveBeenCalledTimes(2);
  });
  it("preserves the unassigned list until a deliberate import, merges only place IDs and removes duplicates", () => {
    values.set("cws:favourites:v1", "L023,S002,cafe,L023");
    expect(hasLegacyFavourites()).toBe(true);
    toggleFavourite("one", "L001");
    expect(favouriteSnapshot("one")).toBe("L001");
    expect(importFavourites("one")).toBe(true);
    expect(favouriteSnapshot("one")).toBe("L001,L023,S002");
    expect(hasLegacyFavourites()).toBe(false);
    expect(favouriteSnapshot("two")).toBe("");
  });
  it("keeps changes in memory if storage is restricted without deleting the original", () => {
    values.set("cws:favourites:v1", "L024");
    localStorage.setItem = () => { throw new Error("storage full"); };
    toggleFavourite("offline", "L023");
    expect(importFavourites("offline")).toBe(false);
    expect(favouriteSnapshot("offline")).toBe("L023,L024");
    expect(favouriteSnapshot("other")).toBe("");
    expect(hasLegacyFavourites()).toBe(true);
  });
});
