import { describe, expect, it } from "vitest";
import { routes } from "../src/data/routes";
import { applyDateAwareRoute, availableTastings, getConditionalRouteStops, getLeidenTimeParts, isLeidenMarketOpen, isLeidensOntzetDate, reorderAvailableStops } from "../src/data/route-conditions";
import { tastingStops } from "../src/data/tastings";
import { getActiveSchaapsvisSpot } from "../src/data/schaapsvis";

describe("Leiden date-aware routes", () => {
  it("uses Europe/Amsterdam rather than the device timezone", () => {
    const parts = getLeidenTimeParts(new Date("2026-10-02T22:30:00Z"));
    expect(parts).toMatchObject({ month: 10, day: 3, hour: 0 });
    expect(isLeidensOntzetDate(new Date("2026-10-02T22:30:00Z"))).toBe(true);
  });

  it("swaps Hortus for Leidens Ontzet only on 3 October", () => {
    const base = routes.find((route) => route.id === "buiten-de-stad")!;
    const special = applyDateAwareRoute(base, new Date("2026-10-03T10:00:00Z"));
    expect(special.locationIds).toContain("L012");
    expect(special.locationIds).not.toContain("L010");
    expect(special.activeVariant).toBe("leidens-ontzet");
    expect(applyDateAwareRoute(base, new Date("2026-10-04T10:00:00Z"))).toBe(base);
  });

  it("does not include Leidens Ontzet in year-round routes", () => {
    for (const route of routes.filter((item) => item.dateVariant !== "leidens-ontzet")) {
      expect(route.locationIds).not.toContain("L012");
    }
  });

  it("shows the Nieuwe Rijn stop only during market hours", () => {
    const route = routes.find((item) => item.id === "markt-en-ambacht")!;
    const wednesdayOpen = new Date("2026-09-23T08:00:00Z");
    const wednesdayBeforeOpening = new Date("2026-09-23T05:00:00Z");
    expect(isLeidenMarketOpen(wednesdayOpen)).toBe(true);
    expect(getConditionalRouteStops(route, "nl", wednesdayOpen)[0]).toMatchObject({ id: "C052", name: "Nieuwe Rijn-markt" });
    expect(isLeidenMarketOpen(wednesdayBeforeOpening)).toBe(false);
    expect(getConditionalRouteStops(route, "nl", wednesdayBeforeOpening)).toEqual([]);
  });

  it("keeps Schaapsvishandel market selection in Leiden time", () => {
    expect(getActiveSchaapsvisSpot(new Date("2026-09-22T22:30:00Z")).id).toBe("S031");
    expect(getActiveSchaapsvisSpot(new Date("2026-09-25T22:30:00Z")).id).toBe("S032");
  });

  it("distinguishes the wider market from the individual stall and switches to the shop in time", () => {
    const early = new Date("2026-09-23T06:15Z");
    expect(isLeidenMarketOpen(early)).toBe(true);
    expect(availableTastings(early)).toEqual([]);
    expect(availableTastings(new Date("2026-09-23T06:30Z"))[0].id).toBe("S031");
    expect(availableTastings(new Date("2026-09-23T14:49Z"))[0].id).toBe("S031");
    expect(availableTastings(new Date("2026-09-23T14:50Z"))[0].id).toBe("S030");
    expect(availableTastings(new Date("2026-09-23T15:50Z")).map((s) => s.id)).toEqual(["S051"]);
  });

  it.each(["2026-10-03", "2026-12-26", "2027-12-25", "2028-01-01"])("skips the ordinary market on %s", (day) => {
    const now = new Date(day + "T11:00Z");
    expect(isLeidenMarketOpen(now)).toBe(false);
    expect(availableTastings(now).some((stop) => stop.id === "S032")).toBe(false);
    expect(getConditionalRouteStops(routes[0], "en", now)).toEqual([]);
  });

  it("checks estimated travel plus the full stop before offering directions", () => {
    const now = new Date("2026-12-20T15:46Z");
    const nearby = tastingStops.find((s) => s.id === "S051")!.coords;
    const acrossTown = tastingStops.find((s) => s.id === "S030")!.coords;
    expect(availableTastings(now, nearby).map((s) => s.id)).toEqual(["S051"]);
    expect(availableTastings(now, acrossTown)).toEqual([]);
    expect(availableTastings(new Date("2026-12-20T15:50Z"), nearby)).toEqual([]);
  });

  it("uses the slower family pace when a stop is nearly closing after a pause", () => {
    const now = new Date("2026-12-20T15:46Z");
    const cheese = tastingStops.find((s) => s.id === "S051")!;
    // At ~180 walking metres, 3 min plus 10 min just fits before 17:00.
    // A family needs 4 min to reach it, leaving no margin before closing.
    const origin = { lat: cheese.coords.lat + 0.0013, lng: cheese.coords.lng };
    expect(availableTastings(now, origin, null, false)).toEqual([cheese]);
    expect(availableTastings(now, origin, null, true)).toEqual([]);
    expect(availableTastings(now, cheese.coords, null, true)).toEqual([cheese]);
  });

  it("preserves skipped locations on optimisation without counting them as visits", () => {
    const saved = ["S031", "L001", "S051", "L023", "S030"];
    expect(reorderAvailableStops(saved, ["L023", "L001"])).toEqual(["S031", "L023", "S051", "L001", "S030"]);
    expect(reorderAvailableStops(saved, [])).toEqual(saved);
  });
});
