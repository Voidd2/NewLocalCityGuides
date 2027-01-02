import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { photography } from "../src/data/place-photography";
import { publicEntities } from "../src/data/public-entities";
import { discoverPlaces, findPlaces, walkingStarts, type DiscoveryItem } from "../src/lib/discovery";

const winter = new Date("2026-12-19T13:00:00Z");
const items = discoverPlaces("nl", winter);
const ids = (places: DiscoveryItem[]) => places.map((place) => place.id);

describe("Leiden discovery", () => {
  it.each(["nl", "de", "en"] as const)("distinguishes the restaurant at De Waag from the historic start in %s", locale => {
    const starts = walkingStarts(locale, winter);
    expect(starts.find(item => item.id === "L023")?.name).toBe("De Waag");
    expect(starts.find(item => item.id === "S091")?.name).toBe("Waag · Restaurant");
  });
  it("shows L001–L044 with individual image files and source records", () => {
    const stops = items.filter((item) => item.kind === "location");
    const expected = Array.from({ length: 44 }, (_, i) => `L${String(i + 1).padStart(3, "0")}`);
    expect(ids(stops).sort()).toEqual(expected);
    expect(new Set(stops.map((stop) => stop.image)).size).toBe(stops.length);

    const files: Buffer[] = [];
    for (const { id, image } of stops) {
      expect(image, id).toMatch(/^\/images\//);
      const file = readFileSync(`public${image}`);
      expect(file.length, id).toBeGreaterThan(0);
      expect(files.some((previous) => previous.equals(file)), id).toBe(false);
      files.push(file);

      const record = photography[id];
      expect(record, id).toBeDefined();
      expect(record.by.trim(), id).not.toBe("");
      expect(record.license.trim(), id).not.toBe("");
      expect(new URL(record.src).protocol, id).toBe("https:");
    }
  });

  it.each(["nl", "en", "de"] as const)("lists each place once under its canonical ID in %s", (locale) => {
    const places = discoverPlaces(locale, winter);
    const visible = new Set(ids(places));
    expect(visible.size).toBe(places.length);
    for (const entity of publicEntities.filter((entry) => entry.aliasOf)) {
      expect(visible.has(entity.sourceId), entity.name).toBe(false);
      expect(visible.has(entity.aliasOf!), entity.name).toBe(true);
    }
    expect(visible.has("L030")).toBe(true); // Pilgrim Museum
    expect(visible.has("S007")).toBe(false);
    expect(places.every((place) => place.intro.trim() && place.href.startsWith("/"))).toBe(true);
  });

  it("matches unaccented and decomposed queries across name and address", () => {
    const search = (query: string) => ids(findPlaces(items, query, "alle", new Set()));
    expect(search("  BONTE   cafe  ")).toEqual(["S099"]);
    expect(search("cafe\u0301 bonte")).toEqual(["S099"]);
    expect(search("morsstraat rabaja")).toEqual(["S109"]);
    expect(search("rabaja pieterskerkhof")).toEqual([]);
  });

  it("intersects searches with favourites and excludes stale or unavailable IDs", () => {
    const saved = new Set(["L001", "S099", "S072", "obsolete"]);
    expect(new Set(ids(findPlaces(items, "", "saved", saved)))).toEqual(new Set(["L001", "S099"]));
    expect(ids(findPlaces(items, "bonte", "saved", saved))).toEqual(["S099"]);
    expect(findPlaces(items, "", "saved", new Set())).toEqual([]);
  });

  it("sorts by distance only with an origin and keeps unlocated places last", () => {
    const get = (id: string) => items.find((item) => item.id === id)!;
    const selection = [get("S040"), get("L003"), get("L001")];
    const original = ["S040", "L003", "L001"];
    expect(ids(findPlaces(selection, "", "alle", new Set(), null))).toEqual(original);

    const ranked = findPlaces(selection, "", "alle", new Set(), get("L001").coords);
    expect(ids(ranked)).toEqual(["L001", "L003", "S040"]);
    expect(ranked[0].distance).toBe(0);
    expect(ranked[1].distance).toBeGreaterThan(0);
    expect(ranked[1].distance).toBeLessThan(200);
    expect(ranked[2].distance).toBe(Infinity);
    expect(ids(selection)).toEqual(original);
  });

  it("respects Leiden midnight for both event pages and seasonal market listings", () => {
    const at = (date: string) => discoverPlaces("en", new Date(date));
    expect(ids(at("2027-05-21T21:59:59Z"))).not.toContain("S072");
    const preview = at("2027-05-21T22:00:00Z");
    expect(findPlaces(preview, "museumnacht", "event", new Set())).toMatchObject([
      { id: "S072", href: "/ontdek/S072", category: "evenement" },
    ]);
    expect(ids(at("2027-06-06T22:00:00Z"))).not.toContain("S072");
    expect(ids(findPlaces(items, "kerstmarkt", "markets", new Set()))).toContain("S062");
    expect(ids(at("2026-12-20T23:00:00Z"))).not.toContain("S062");
  });
});
