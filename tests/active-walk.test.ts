import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { activeWalkSnapshot, moveWalk, parseActiveWalk, saveActiveWalk, type Walk } from "../src/lib/active-walk";

const walk: Walk = { ids: ["L023", "L001"], loop: true, step: 1, key: "walk", family: true, stars: ["L023"] };

describe("resuming a walk started directly in the planner", () => {
  const data = new Map<string, string>();
  const current = (owner?: string) => parseActiveWalk(activeWalkSnapshot(owner));

  beforeEach(() => {
    data.clear();
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
      removeItem: (key: string) => data.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("restores existing route data for the signed-in owner only", () => {
    data.set("cws:walk:leiden:v1:alice", JSON.stringify(walk));
    data.set("cws:walk:leiden:v1", JSON.stringify(walk));
    expect(current("alice")).toEqual(walk);
    expect(current("bob")).toBeNull();
    expect(current()).toBeNull();
    expect(saveActiveWalk("", walk)).toBe(false);
  });

  it("keeps the return leg and stars until the walk is finished", () => {
    const change = vi.fn();
    window.addEventListener("cws:active-walk", change);
    expect(saveActiveWalk("alice", walk)).toBe(true);
    const returning = { ...walk, step: walk.ids.length, stars: [...walk.ids] };
    expect(saveActiveWalk("alice", returning)).toBe(true);
    expect(current("alice")).toEqual(returning);
    expect(saveActiveWalk("alice", null)).toBe(true);
    expect(current("alice")).toBeNull();
    expect(change).toHaveBeenCalledTimes(3);
  });

  it("distinguishes confirmed visits from map jumps and skips, including after reload", () => {
    const start = { ...walk, ids: ["L023", "L010", "L029", "L041"], step: 0 };
    const skipped = moveWalk(start, 1)!;
    const jumped = moveWalk(skipped, 3)!;
    expect(jumped.visited).toBeUndefined();
    const returning = moveWalk(jumped, 4, true)!;
    expect(returning.visited).toEqual(["L041"]);
    expect(saveActiveWalk("alice", returning)).toBe(true);
    const back = moveWalk(current("alice")!, 1)!;
    expect(back).toEqual({ ...start, visited: ["L041"], step: 1 });
    const next = moveWalk(back, 2, true)!;
    expect(next.visited).toEqual(["L041", "L010"]);
    expect(moveWalk(moveWalk(next, 1)!, 2, true)).toEqual(next);
    expect(moveWalk(returning, 5, true)).toBeNull();
  });

  it("keeps progress during client navigation when writes to browser storage fail", () => {
    data.set("cws:walk:leiden:v1:test", JSON.stringify({ ...walk, step: 0 }));
    const blocked = () => { throw new Error("storage disabled"); };
    vi.spyOn(localStorage, "setItem").mockImplementation(blocked);
    vi.spyOn(localStorage, "removeItem").mockImplementation(blocked);
    expect(saveActiveWalk("test", walk)).toBe(false);
    expect(current("test")).toEqual(walk);
    expect(current("other")).toBeNull();
    expect(saveActiveWalk("test", null)).toBe(false);
    expect(current("test")).toBeNull();
  });

  it("rejects finished, out-of-range and corrupt records", () => {
    for (const invalid of [
      { step: 3 }, { step: 2, loop: false }, { step: -1 }, { step: 0.5 }, { ids: [] },
      { ids: ["L023", "L023"] }, { ids: ["L023", null] }, { family: "false" },
      { stars: ["L005"] }, { stars: ["L023", "L023"] }, { key: "" },
      { visited: ["L023", "L023"] }, { visited: ["L041"] }, { visited: "L023" },
    ]) expect(parseActiveWalk(JSON.stringify({ ...walk, ...invalid }))).toBeNull();
    expect(parseActiveWalk('{"ids":[')).toBeNull();
  });
});
