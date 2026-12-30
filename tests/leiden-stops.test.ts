import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { locations } from "../src/data/locations";
import { getLocationStory } from "../src/data/stories";
import { routes } from "../src/data/routes";
import { applyDateAwareRoute, getConditionalRouteStops, isLeidenMarketOpen } from "../src/data/route-conditions";
import { getPublicRoutePreview } from "../src/data/public-route-seo";
import { haversineMeters } from "../src/lib/route-engine";

describe("Leiden stops and routes", () => {
  it("keeps coordinates in sync with the research record", () => {
    const references = readFileSync("docs/research/leiden-stops.md", "utf8");
    expect(locations).toHaveLength(44);
    expect(new Set(locations.map(({ slug }) => slug)).size).toBe(locations.length);
    for (const [index, place] of locations.entries()) {
      expect(place.id).toBe("L" + String(index + 1).padStart(3, "0"));
      const coords = place.coords!;
      expect(coords.lat).toBeGreaterThan(52.13);
      expect(coords.lat).toBeLessThan(52.18);
      expect(coords.lng).toBeGreaterThan(4.46);
      expect(coords.lng).toBeLessThan(4.53);
      const line = references.split("\n").find((line) => line.startsWith("| " + place.id + " |"));
      expect(line).toContain("](https://");
      expect(line).toContain(coords.lat + ", " + coords.lng);
    }
  });

  it("has a distinct introduction and a readable story without internal notes in all languages", () => {
    for (const place of locations) {
      expect(place.shortDescription).toBe(place.shortDescriptionLocalized.nl);
      const edition = getLocationStory(place.id)!;
      expect(new Set(Object.values(edition.readingText)).size).toBe(3);
      for (const locale of ["nl", "en", "de"] as const) {
        const intro = place.shortDescriptionLocalized[locale];
        expect(intro.length).toBeGreaterThan(45);
        const text = edition.readingText[locale];
        expect(text.length).toBeGreaterThan(450);
        expect(text).toContain("\n\n");
        expect(text).not.toContain(intro);
        expect(text).not.toMatch(/CityWalkStories|voor de app|\bL0\d\d\b|\*\*|^BRONNEN$|VOICE-OVER|for this project|in de app/im);
      }
    }
    expect(getLocationStory("L999")).toBeUndefined();
  });

  it("counts required stops only, with distinct and geographically coherent circuits", () => {
    for (const route of routes) {
      const preview = getPublicRoutePreview(route.slug)!;
      expect(preview.approximateStops).toBe(route.locationIds.length);
      expect(route.stops).toBe(new Set(route.locationIds).size);
      expect(route.isLoop).toBe(true);
      const pins = route.locationIds.map((id) => locations.find((place) => place.id === id)!.coords!);
      const airDistance = pins.reduce((sum, pin, i) => sum + haversineMeters(pin, pins[(i + 1) % pins.length]), 0);
      const roadDistance = 1000 * Number.parseFloat(route.distance.replace(",", "."));
      expect(roadDistance).toBeGreaterThan(airDistance - 50);
      expect(roadDistance).toBeLessThan(airDistance * 1.65);
      for (const highlight of preview.copy.nl.highlights) {
        if (!highlight.entitySlug) continue;
        const id = locations.find((place) => place.slug === highlight.entitySlug)!.id;
        expect(route.locationIds).toContain(id);
      }
    }
    const cycle = routes.find(({ type }) => type === "cycling")!;
    const date = new Date("2026-10-03T11:00:00Z");
    const special = applyDateAwareRoute(cycle, date);
    expect(applyDateAwareRoute(special, date)).toBe(special);
    expect(special.locationIds.indexOf("L012")).toBe(special.locationIds.indexOf("L009") + 1);
    expect(special.stops).toBe(cycle.stops);
  });

  it("uses Amsterdam market hours in summer and winter, with an exclusive closing time", () => {
    for (const start of ["2026-01-17T07:00:00Z", "2026-08-19T06:00:00Z"]) {
      const open = Date.parse(start);
      expect(isLeidenMarketOpen(new Date(open - 1))).toBe(false);
      expect(getConditionalRouteStops(routes[0], "en", new Date(open))).toHaveLength(1);
      expect(isLeidenMarketOpen(new Date(open + 9 * 3600000 - 1))).toBe(true);
      expect(isLeidenMarketOpen(new Date(open + 9 * 3600000))).toBe(false);
    }
  });
});
