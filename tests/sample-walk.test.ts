import { existsSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { sampleWalk, sampleLink, sampleView } from "../src/lib/sample-walk";
import { getLocationById } from "../src/data/locations";
import { photography } from "../src/data/place-photography";
import { getLocationMediaManifest } from "../src/data/media-manifest";
import { nearbyCandidate } from "../src/lib/guide-navigation";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

vi.mock("server-only", () => ({}));

describe("Free first stop", () => {
  it("only exposes De Burcht, separate from the paid API", () => {
    expect(sampleWalk.map((s) => s.id)).toEqual(["L001"]);
    for (const [index, stop] of sampleWalk.entries()) {
      const point = getLocationById(stop.id)!;
      expect(point.slug).toBe(stop.key);
      expect(point.coords).toBeTruthy();
      expect(nearbyCandidate([point], { ...point.coords!, accuracy: 12 })).toBe(point);
      for (const reading of [false, true]) {
        const link = new URL(sampleLink(index, reading), "https://citywalkstories.com");
        expect(link.pathname).toBe("/sample");
        expect(sampleView(link.search)).toEqual({ index, reading });
        expect(link.search).not.toMatch(/L00[123]|lat|lng|token/);
      }
    }
  });

  it("keeps the existing sample URL and safely ignores unknown stops", () => {
    expect(sampleLink(0)).toEqual("/sample");
    expect(sampleLink(100)).toEqual("/sample");
    expect(sampleView("?stop=unknown&view=story")).toEqual({ index: 0, reading: false });
    for (const stop of ["vismarkt", "koornbrug"]) {
      expect(sampleView("?stop=" + stop + "&view=story")).toEqual({ index: 0, reading: false });
    }
    for (const { sample } of [nl, en, de]) {
      expect(sample).not.toHaveProperty("L002");
      expect(sample).not.toHaveProperty("L003");
    }
  });

  it.each([nl, en, de])("offers a localised observation and answer for every stop", ({ sample }) => {
    for (const stop of sampleWalk) {
      const copy = sample[stop.id];
      const options = [copy.a, copy.b, copy.c];
      expect(new Set(options).size).toBe(3);
      expect(options[stop.answer].length).toBeGreaterThan(1);
      expect(copy.solution.length).toBeGreaterThan(12);
      expect(copy.story.length).toBeGreaterThan(100);
      expect(copy.question.endsWith("?")).toBe(true);
    }
  });

  it("uses the licensed and public-domain pair with two actual files", () => {
    const { historical, current } = getLocationMediaManifest("L003")!;
    expect(historical.rights).toBe("public-domain");
    expect(current.rights).toBe("licensed");
    expect(historical.src).not.toEqual(current.src);
    expect(existsSync("public" + current.src)).toBe(true);
    expect(existsSync("public" + historical.src)).toBe(true);
    expect(photography["Koornbrug · 1890–1905"].src).toContain("Korenbeurs_1900");
    expect(photography["Koornbrug · Nieuwe Rijn"].by).toBe("Kleon3");
  });
});
