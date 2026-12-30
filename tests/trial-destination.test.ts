import { describe, expect, it, vi } from "vitest";
import { loadDestination, saveDestination } from "../src/components/trial/trial-destination";
import { landmarks } from "../src/components/trial/landmarks";
import { selectedFilmIds } from "../src/data/film-selection";

describe("trial navigation", () => {
  const stops = [{ id: "L023" }, { id: "L001" }];
  const tab = () => {
    let saved: string | null = null;
    return { sessionStorage: {
      getItem: () => saved,
      setItem: (_: string, value: string) => { saved = value; },
      removeItem: () => { saved = null; },
    } };
  };

  it("remembers only a tentative stop in this tab, without GPS or a grant", () => {
    const browser = tab();
    saveDestination(browser, "visitor", "L023");
    expect(loadDestination(browser, "visitor", stops)).toBe("L023");
    expect(Object.keys(JSON.parse(browser.sessionStorage.getItem()!))).toEqual(["owner", "id", "expires"]);
    expect(loadDestination(tab(), "visitor", stops)).toBeNull();
    expect(loadDestination(browser, "other", stops)).toBeNull();
    expect(browser.sessionStorage.getItem()).toBeNull();
  });

  it("tolerates blocked storage, removed films and stale choices", () => {
    const browser = tab();
    saveDestination(browser, "visitor", "L023");
    expect(loadDestination(browser, "visitor", [])).toBeNull();
    saveDestination(browser, "visitor", "L023");
    const now = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 7 * 3600000);
    try { expect(loadDestination(browser, "visitor", stops)).toBeNull(); }
    finally { now.mockRestore(); }
    const blocked = { get sessionStorage(): never { throw new Error("disabled"); } };
    saveDestination(blocked, "visitor", "L023");
    expect(loadDestination(blocked, "visitor", stops)).toBeNull();
  });

  it("offers a local landmark cue for each trial film in all three languages", () => {
    expect(Object.keys(landmarks).sort()).toEqual([...selectedFilmIds].sort());
    for (const id of selectedFilmIds) {
      expect(landmarks[id]).toMatchObject({ nl: expect.any(String), en: expect.any(String), de: expect.any(String) });
    }
  });
});
