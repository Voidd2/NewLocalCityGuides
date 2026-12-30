import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BeforeDeparture } from "../src/components/routes/BeforeDeparture";
import { getLocationById } from "../src/data/locations";
import { publicRoutePreviews } from "../src/data/public-route-seo";
import { getRouteBySlug } from "../src/data/routes";
import { locales } from "../src/i18n/config";
import { nearbyCandidate } from "../src/lib/guide-navigation";

const expected = {
  "centrum-route": { name: "De Burcht", street: "Burgsteeg", minutes: 40, point: "52.1587506,4.4929145" },
  "buiten-de-stad": { name: "Molen De Valk", street: "Lammermarkt", minutes: 25, point: "52.1645884,4.4861395" },
  "markt-en-ambacht": { name: "Koornbrug", street: "Nieuwe Rijn", minutes: 55, point: "52.1580264,4.492141" },
};

describe.each(publicRoutePreviews)("Before departure · $slug", (route) => {
  const start = expected[route.slug as keyof typeof expected];
  const cycling = route.type === "cycling";

  it.each(locales)("shows a collapsed, localized estimate and a single start pin in %s", (locale) => {
    const html = renderToStaticMarkup(createElement(BeforeDeparture, { route, locale }));
    expect(html).toMatch(/^<details(?![^>]*\bopen\b)[^>]*><summary>/);
    expect(html).toContain({ nl: "Voor vertrek", en: "Before you go", de: "Vor dem Start" }[locale]);
    expect(html).toContain(start.name);
    expect(html).toContain(start.street);
    expect(html).toContain(`${start.minutes} min`);
    expect(html).toContain(route.duration[locale]);
    expect(html).toContain(`${cycling ? 12 : 4} km/${locale === "nl" ? "u" : "h"}`);

    const links = [...html.matchAll(/href="(https:\/\/www\.google\.com\/maps\/dir\/[^"]+)"/g)];
    expect(links).toHaveLength(1);
    const url = new URL(links[0][1].replaceAll("&amp;", "&"));
    expect(Object.fromEntries(url.searchParams)).toEqual({
      api: "1",
      destination: start.point,
      travelmode: cycling ? "bicycling" : "walking",
    });
    expect(html).not.toMatch(/\bL\d{3}\b|locationIds/);
  });

  it("places the arrival pin within the guide's first-stop detection radius", () => {
    const first = getLocationById(getRouteBySlug(route.slug)!.locationIds[0])!;
    const [lat, lng] = start.point.split(",").map(Number);
    expect(nearbyCandidate([first], { lat, lng, accuracy: 10 })).toBe(first);
  });
});

it("does not suggest an unverified start for another route", () => {
  const route = { ...publicRoutePreviews[0], slug: "unknown-route" };
  expect(renderToStaticMarkup(createElement(BeforeDeparture, { route, locale: "en" }))).toBe("");
});
