import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { formatEventDates, getVisibleSpots, localSpots } from "../src/data/local-spots";
import { getRecommendationsForRoute, getSchaapsvisContextMessage, getSchaapsvisMessage } from "../src/data/local-recommendations";
import { getSchaapsvisRouteCopy } from "../src/data/schaapsvis";
import { blogPosts } from "../src/data/seo-content";

function venue(id: string) {
  const spot = localSpots.find((item) => item.id === id);
  if (!spot) throw new Error(`Missing venue ${id}`);
  return spot;
}

describe("Leiden venue data", () => {
  it("keeps all venue IDs unique, sourced and localized", () => {
    const report = readFileSync("docs/LEIDEN-VENUES.md", "utf8").split("\n");
    expect(new Set(localSpots.map((item) => item.id)).size).toBe(localSpots.length);
    for (const spot of localSpots) {
      const row = report.find((line) => line.startsWith(`| ${spot.id} |`));
      expect(row, spot.id).toContain(spot.name);
      expect(row, spot.id).toContain("https://");
      if (spot.website) expect(new URL(spot.website).protocol).toBe("https:");
      if (spot.hours) expect(spot.hours, spot.id).toHaveLength(7);
      if (spot.coords) {
        expect(row, spot.id).toContain("api.pdok.nl");
        expect(spot.coords.lat).toBeGreaterThan(52.1);
        expect(spot.coords.lat).toBeLessThan(52.2);
        expect(spot.coords.lng).toBeGreaterThan(4.4);
        expect(spot.coords.lng).toBeLessThan(4.6);
      }
      for (const language of ["nl", "de", "en"] as const) {
        expect(spot.description[language].length, spot.id).toBeGreaterThan(30);
      }
    }
  });

  it("uses the current visitor entrances and avoids publishing unconfirmed seasonal hours", () => {
    expect(venue("S007").address).toBe("Kloksteeg 16, Leiden");
    expect(venue("S007").coords).toEqual(venue("S013").coords);
    expect(venue("S010").address).toBe("Middelstegracht 143, Leiden");
    expect(venue("S010").coords?.lng).toBeCloseTo(4.498304, 5);
    expect(venue("S012").coords?.lng).toBeCloseTo(4.453579, 5);
    expect(venue("S006").hours?.[0]).toBe("10:00-17:00");
    expect(venue("S011").hours).toBeUndefined();
    expect(venue("S013").hours).toBeUndefined();
  });

  it("uses local midnight for event listings and preserves each Christmas market period", () => {
    const visible = (s: string) => getVisibleSpots(new Date(s)).includes(venue("S062"));
    expect(visible("2026-11-26T22:59:59Z")).toBe(false);
    expect(visible("2026-11-26T23:00:00Z")).toBe(true);
    expect(visible("2026-12-20T22:59:59Z")).toBe(true);
    expect(visible("2026-12-20T23:00:00Z")).toBe(false);
    const dates = venue("S062").eventDates!;
    for (const language of ["nl", "de", "en"]) {
      const periods = formatEventDates(dates, language).split(" · ");
      expect(periods).toHaveLength(2);
      expect(periods[0]).toMatch(/11.*13.*2026/);
      expect(periods[1]).toMatch(/17.*20.*2026/);
    }
    for (const spot of localSpots) {
      if (!spot.seasonal) continue;
      const event = spot.eventDates!;
      expect(event.showFrom <= event.start && event.start <= event.end).toBe(true);
      expect(event.hideAfter).toBe(event.end);
    }
  });

  it("distinguishes shop hours from stall hours even when the visitor is in another time zone", () => {
    const wed = new Date("2026-09-22T22:30:00Z");
    const sat = new Date("2026-12-19T10:00:00Z");
    expect(getSchaapsvisMessage("nl", wed).mapsQuery).toBe("Botermarkt 10, Leiden");
    expect(getSchaapsvisMessage("en", sat).mapsQuery).toBe("Aalmarkt 21, Leiden");
    expect(getSchaapsvisContextMessage(99.6, "de", wed)).toContain("100 m Luftlinie");
    expect(getRecommendationsForRoute("en", wed).others).toEqual([]);
    expect(getRecommendationsForRoute("en", sat).others[0]?.id).toBe("tony-stroopwafel");
    expect(venue("S031").hours?.[2]).toBe("08:30-17:00");
    expect(venue("S032").hours?.[5]).toBe("08:30-17:00");
    expect(venue("S030").hours?.[2]).toBe("09:00-18:00");
    expect(getSchaapsvisMessage("nl", new Date("2026-09-23T15:00:00Z")).spotId).toBe("S030");
    expect(getSchaapsvisRouteCopy("nl", new Date("2026-12-20T10:00:00Z")).description).toContain("gesloten");
    const article = blogPosts.find((post) => post.slug === "leiden-market-days-schaapsvishandel")!;
    for (const locale of ["nl", "en", "de"] as const) {
      const bullets = article.sections.flatMap((section) => section.bullets?.[locale] ?? []).join(" ");
      expect(bullets).toContain("Botermarkt 10");
      expect(bullets).toContain("Aalmarkt 21");
    }
  });
});
