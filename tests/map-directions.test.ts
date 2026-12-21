import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Directions } from "../src/components/map/Directions";
import { BeforeDeparture } from "../src/components/routes/BeforeDeparture";
import { publicRoutePreviews } from "../src/data/public-route-seo";
import { locales } from "../src/i18n/config";
import { appleDirections, directions } from "../src/lib/guide-navigation";

const place = { id: "L023", name: "De Waag", coords: { lat: 52.16, lng: 4.49 } };

describe("external directions", () => {
  it("uses the same street-level Burcht gate from a story, a saved walk and the trial", () => {
    const burcht = { id: "L001", name: "De Burcht", coords: { lat: 52.158986, lng: 4.49243 } };
    for (const build of [appleDirections, directions]) {
      expect(new URL(build(burcht)).searchParams.get("destination")).toBe("52.1587506,4.4929145");
    }
  });

  it.each([false, true])("only sends the destination and provider-specific mode (cycling %s)", (cycling) => {
    const google = new URL(directions(place, cycling));
    const apple = new URL(appleDirections(place, cycling));
    expect(google.origin + google.pathname).toBe("https://www.google.com/maps/dir/");
    expect(apple.origin + apple.pathname).toBe("https://maps.apple.com/directions");
    expect(Object.fromEntries(google.searchParams)).toEqual({
      api: "1",
      destination: "52.16,4.49",
      travelmode: cycling ? "bicycling" : "walking",
    });
    expect(Object.fromEntries(apple.searchParams)).toEqual({
      destination: "52.16,4.49",
      mode: cycling ? "cycling" : "walking",
    });
  });

  it("encodes missing or invalid pins as a place name in Leiden without injecting extra parameters", () => {
    for (const coords of [null, { lat: NaN, lng: 4.49 }, { lat: 52, lng: 200 }]) {
      for (const build of [appleDirections, directions]) {
        const name = "Café & tuin? #2&origin=Test";
        const url = new URL(build({ name, coords }));
        expect(url.searchParams.get("destination")).toBe(name + ", Leiden");
        expect(url.searchParams.has("origin")).toBe(false);
      }
    }
  });

  it.each(locales)("provides accessible links without referrer or visitor data in %s", (locale) => {
    const html = renderToStaticMarkup(createElement(Directions, { place, locale, compact: true }));
    expect(html).toContain({ nl: "Apple Kaarten", en: "Apple Maps", de: "Apple Karten" }[locale]);
    expect(html).toContain("Google Maps");
    expect(html).toContain("De Waag");
    expect(html.match(/rel="noopener noreferrer"/g)).toHaveLength(2);
    expect(html).not.toContain(place.id);
  });

  it.each(publicRoutePreviews)("sends both providers to the same entry point for $slug", (route) => {
    const html = renderToStaticMarkup(createElement(BeforeDeparture, { route, locale: "nl" }));
    const providers = [...html.matchAll(/href="(https:\/\/(?:maps\.apple\.com|www\.google\.com)\/[^"]+)"/g)]
      .map((match) => new URL(match[1].replaceAll("&amp;", "&")));
    expect(providers).toHaveLength(2);
    expect(providers[1].hostname).toBe("maps.apple.com");
    expect(providers[1].searchParams.get("mode")).toBe(route.type);
    expect(providers[1].searchParams.get("destination")).toBe(providers[0].searchParams.get("destination"));
  });
});
