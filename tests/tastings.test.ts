import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TastingHours } from "../src/components/planner/TastingHours";
import { locales } from "../src/i18n/config";
import { localSpots } from "../src/data/local-spots";
import { nextTastingOpening, tastingInfo, tastingOpen, tastingStops } from "../src/data/tastings";

describe("Leiden food stops", () => {
  it("uses the same verified address, marker and hours as the local directory", () => {
    expect(tastingStops.map((place) => place.id)).toEqual(["S031", "S032", "S030", "S051"]);
    for (const stop of tastingStops) {
      const spot = localSpots.find((item) => item.id === stop.id)!;
      expect(stop).toMatchObject({ address: spot.address, phone: spot.phone, coords: spot.coords, minutes: 10 });
      expect(stop.hours).toEqual(spot.hours);
    }
    const cheese = tastingStops.find((stop) => stop.kind === "cheese");
    expect(cheese).toMatchObject({
      name: "Fromagerie Bon",
      address: "Oude Rijn 1, Leiden",
      coords: { lat: 52.15944971, lng: 4.4916491 },
    });
  });

  it.each([
    ["S030", "2026-07-07T07:00Z", "2026-07-07T16:00Z"],
    ["S030", "2026-12-19T08:00Z", "2026-12-19T16:00Z"],
    ["S031", "2026-07-08T06:30Z", "2026-07-08T15:00Z"],
    ["S032", "2026-12-19T07:30Z", "2026-12-19T16:00Z"],
    ["S051", "2026-12-16T09:00Z", "2026-12-16T18:00Z"],
    ["S051", "2026-12-17T09:00Z", "2026-12-17T19:00Z"],
    ["S051", "2026-12-18T09:00Z", "2026-12-18T19:00Z"],
    ["S051", "2026-12-19T08:00Z", "2026-12-19T18:00Z"],
    ["S051", "2026-12-20T11:00Z", "2026-12-20T16:00Z"],
  ])("checks %s from %s until %s including the full stay", (id, from, until) => {
    const opening = Date.parse(from);
    const closing = Date.parse(until);
    expect(tastingOpen(id, new Date(opening - 1))).toBe(false);
    expect(tastingOpen(id, new Date(opening))).toBe(true);
    expect(tastingOpen(id, new Date(closing - 1))).toBe(true);
    expect(tastingOpen(id, new Date(closing))).toBe(false);
    expect(tastingOpen(id, new Date(closing - 600_001), 10)).toBe(true);
    expect(tastingOpen(id, new Date(closing - 600_000), 10)).toBe(false);
  });

  it.each([
    ["S031", "2026-07-07T22:30Z", "2026-07-08T06:30Z"],
    ["S030", "2026-12-20T12:00Z", "2026-12-22T08:00Z"],
    ["S051", "2026-12-20T11:00Z", "2026-12-23T09:00Z"],
    ["S051", "2026-03-28T21:00Z", "2026-03-29T10:00Z"],
    ["S051", "2026-10-24T21:00Z", "2026-10-25T11:00Z"],
    ["S030", "2026-12-24T17:00Z", "2026-12-29T08:00Z"],
    ["S032", "2026-12-19T16:00Z", "2027-01-02T07:30Z"],
    ["S032", "2027-12-18T16:00Z", "2028-01-08T07:30Z"],
    ["S032", "2026-10-03T11:00Z", "2026-10-10T06:30Z"],
  ])("finds the next opening of %s after %s across weekends, closures and DST", (id, at, next) => {
    const result = nextTastingOpening(id, new Date(at));
    expect(result).toEqual(new Date(next));
    expect(tastingOpen(id, result!)).toBe(true);
  });

  it("distinguishes confirmed closures from exceptional dates with unknown hours", () => {
    const christmas = new Date("2026-12-25T11:00Z");
    const boxingDay = new Date("2026-12-26T11:00Z");
    expect(tastingOpen("S030", christmas)).toBe(false);
    expect(tastingOpen("S032", boxingDay)).toBe(false);
    expect(tastingInfo("S032", "nl", boxingDay)).toMatchObject({
      open: false, today: "Gesloten", uncertain: false, warning: expect.stringContaining("2026"),
    });
    expect(tastingInfo("S051", "en", christmas)).toMatchObject({
      uncertain: true, warning: expect.stringContaining("unconfirmed"),
    });
    expect(tastingInfo("S030", "de", new Date("2027-05-06T10:00Z"))?.uncertain).toBe(true);
    expect(tastingInfo("S051", "nl", new Date("2027-10-03T11:00Z"))?.uncertain).toBe(true);
  });

  it.each(locales)("localizes the whole weekly schedule, next opening, disclosures and family prompts in %s", (locale) => {
    const sunday = new Date("2026-12-20T12:00Z");
    const day = { nl: "zondag", en: "Sunday", de: "Sonntag" }[locale];
    const closed = { nl: "Gesloten", en: "Closed", de: "Geschlossen" }[locale];
    const cheese = tastingInfo("S051", locale, sunday)!;
    const stall = tastingInfo("S032", locale, sunday)!;
    expect(cheese.week).toHaveLength(7);
    expect(cheese.week[6]).toEqual({ day, hours: "12:00–17:00" });
    expect(cheese.today).toBe("12:00–17:00");
    expect(cheese.open).toBe(true);
    expect(cheese.nextLabel).toContain("10:00");
    expect(cheese.description).toMatch(/twee personen|two or more|zwei Personen/);
    expect(stall.today).toBe(closed);
    expect(stall.nextLabel).toContain("08:30");
    expect(stall.website).toContain("/" + locale + "/marktkraam-leiden");
    expect(stall.disclosure).toMatch(/familiebedrijf|family business|Familienbetrieb/);
    for (const entry of [stall, cheese]) {
      expect(entry.family).toContain({ nl: "kinderen", en: "children", de: "Kinder" }[locale]);
      expect(entry.disclosure).toBeTruthy();
      expect(entry.warning).toBeTruthy();
    }
  });

  it("fails closed for missing records, invalid dates and impossible stays", () => {
    const date = new Date("2026-12-20T12:00Z");
    expect(tastingOpen("unknown", date)).toBe(false);
    expect(tastingOpen("S051", date, -1)).toBe(false);
    expect(tastingOpen("S051", date, NaN)).toBe(false);
    expect(tastingOpen("S051", new Date(NaN))).toBe(false);
    expect(nextTastingOpening("unknown", date)).toBeNull();
    expect(tastingInfo("S051", "nl", new Date(NaN))).toBeUndefined();
  });
});

describe("TastingHours", () => {
  function render(id: string, locale: "nl" | "en" | "de", at?: Date) {
    return renderToStaticMarkup(createElement(TastingHours, { id, locale, at }));
  }

  it("statically renders a regular week without freezing the current status into the cached page", () => {
    const markup = render("S051", "nl");
    expect(markup).toMatch(/^<details(?![^>]*\bopen\b)[^>]*><summary/);
    expect(markup).toContain("Openingstijden");
    expect(markup).not.toContain("volgens rooster");
    expect(markup.match(/<dt>/g)).toHaveLength(7);
    expect(markup).toContain("https://www.fromageriebon.nl/proeverijen/");
    expect(render("L023", "nl")).toBe("");
  });

  it("shows a scheduled visit in Amsterdam time and no suggestion of a second visit while open", () => {
    const markup = render("S051", "de", new Date("2026-12-20T14:00Z"));
    expect(markup).toContain("Laut Plan geöffnet");
    expect(markup).toContain("heute 12:00–17:00");
    expect(markup).not.toContain("Nächste Öffnung");
  });

  it("shows the next opening after a confirmed closure, overriding the normal weekday in the table", () => {
    const markup = render("S032", "en", new Date("2026-12-26T14:00Z"));
    expect(markup).toContain("Closed as scheduled");
    expect(markup).toContain("Next opening");
    expect(markup).toContain("2027-01-02T07:30:00.000Z");
    expect(markup).not.toContain("08:30–17:00");
    expect(markup).toContain("25 and 26 December 2026");
    expect(markup).toContain("/en/marktkraam-leiden");
  });

  it("does not claim the shop is open on an unconfirmed holiday", () => {
    const markup = render("S051", "nl", new Date("2026-12-25T14:00Z"));
    expect(markup).toContain("Controleer de feestdaguren");
    expect(markup).not.toContain("Open volgens rooster");
  });
});
