import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { familyClues } from "../src/data/family-clues";
import { locations } from "../src/data/locations";
import { tastingOpen } from "../src/data/tastings";
import {
  historicalIds,
  omittedStops,
  parsePreferences,
  unpack,
  validPreferences,
  withPreviousVisits,
} from "../src/lib/walk-preferences";
import { planWalk } from "../src/lib/walk-planner";
import { WalkingNetwork } from "../src/lib/walking-network";

const network = new WalkingNetwork(JSON.parse(readFileSync("public/routing/leiden.json", "utf8")));
const base = {
  start: "L023",
  now: new Date("2026-12-19T10:00:00Z"),
  minutes: 0,
  loop: true,
  fish: false,
} as const;
const pin = (id: string) => locations.find((p) => p.id === id)!.coords!;
describe("Personalised visits", () => {
  it("offers a different outdoor challenge at every historical location in all three languages", () => {
    expect(new Set(Object.keys(familyClues))).toEqual(historicalIds);
    for (const entries of Object.values(familyClues)) {
      expect(entries).toHaveLength(3);
      expect(entries.every((text) => text.trim().length > 20)).toBe(true);
    }
    expect(new Set(Object.values(familyClues).flat()).size).toBe(3 * historicalIds.size);
  });
  it("takes historical IDs and choices only, including the undo state", () => {
    for (const bad of [
      false,
      null,
      [],
      { L023: "yes" },
      { lat: 52.14 },
      { S032: "liked" },
      { L001: "passed", L999: "seen" },
    ]) {
      expect(validPreferences(bad)).toBe(false);
      expect(parsePreferences(bad)).toEqual({});
    }
    const prefs = withPreviousVisits({ L023: "neutral", L001: "liked", L002: "passed" }, [
      "L023",
      "L003",
      "L003",
      "S051",
    ]);
    expect(unpack(prefs)).toEqual({ seen: ["L003"], liked: ["L001"], passed: ["L002"] });
  });
  it("keeps the physical origin but doesn't repeat a visit, even from GPS or a favourite", () => {
    for (const start of ["L023", pin("L023")]) {
      const route = planWalk(network, {
        ...base,
        start,
        excluded: omittedStops(["L023"], ["L003"]),
        preferred: ["L023", "L003"],
        favourites: ["L003"],
      })!;
      expect(route.ids).not.toContain("L023");
      expect(route.ids).not.toContain("L003");
      expect(route.approach).toBeGreaterThan(0);
      expect(route.ids).toEqual(expect.arrayContaining(["L001", "L006", "L010", "L015"]));
      expect(route.originSkipped).toBe(typeof start === "string");
    }
  });
  it("does not return to a nearly identical entrance or silently recycle the entire list", () => {
    expect(omittedStops(["L007", "L014", "L033"], [])).toEqual(expect.arrayContaining(["L030", "L010", "L039"]));
    expect(omittedStops(["L002"], [])).not.toContain("L022");
    expect(omittedStops([], ["L014"])).not.toContain("L010");
    expect(planWalk(network, { ...base, excluded: [...historicalIds] })).toBeNull();
    expect(
      planWalk(network, { ...base, excluded: [...historicalIds].filter((id) => id !== "L023") })!.ids,
    ).toEqual(["L023"]);
  });
  it("never repeats a visited start for any of the historical places", () => {
    for (const place of locations) {
      const walk = planWalk(network, { ...base, start: place.id, excluded: omittedStops([place.id], []) })!;
      expect(walk.ids).not.toContain(place.id);
      expect(walk.ids.length).toBeGreaterThan(0);
    }
  }, 30000);
  it("favours a liked stop and budgets more time when walking with children", () => {
    const preferred = planWalk(network, { ...base, minutes: 60, preferred: ["L026"] })!;
    expect(preferred.ids).toContain("L026");
    const family = planWalk(network, { ...base, family: true })!;
    expect(family.duration).toBe(Math.ceil(family.meters / 55 + family.stories * 5));
    expect(family.ids).toEqual(planWalk(network, base)!.ids);
  });
  it("offers a market before the shop, checks both visits and doesn't change the underlying stories", () => {
    for (const [stamp, seafood] of [
      ["2026-12-16T10:00Z", "S031"],
      ["2026-12-19T10:00Z", "S032"],
      ["2026-12-15T10:00Z", "S030"],
      ["2026-12-20T12:00Z", undefined],
    ] as const) {
      const now = new Date(stamp);
      const plain = planWalk(network, { ...base, now, family: true })!;
      const both = planWalk(network, { ...base, now, fish: true, cheese: true, family: true })!;
      expect(both.ids.filter((id) => id.startsWith("L"))).toEqual(plain.ids);
      expect(both.fish?.id).toBe(seafood);
      expect(both.cheese?.id, stamp).toBe(stamp.startsWith("2026-12-15") ? undefined : "S051");
      for (const choice of [both.fish, both.cheese])
        if (choice) {
          expect(tastingOpen(choice.id, choice.arrival, 10)).toBe(true);
          expect(both.ids[choice.index]).toBe(choice.id);
        }
      expect(both.duration - plain.duration).toBeGreaterThanOrEqual(
        (Number(!!both.fish) + Number(!!both.cheese)) * 10,
      );
    }
  });
});
