import { describe, expect, it } from "vitest";
import sitemap from "../src/app/sitemap";
import { publicEntities, publicEntityPath } from "../src/data/public-entities";
import { publicVisitTips } from "../src/data/public-visit-tips";
import { locales } from "../src/i18n/config";
import { featuredPlaces, placePreview } from "../src/lib/place-previews";
import { localizedUrl } from "../src/lib/seo";

describe("Leiden discovery and access boundaries", () => {
  const pages = sitemap();
  const urls = new Set(pages.map(page => page.url));
  it("only lists unique canonical pages with reciprocal translations", () => {
    expect(pages.length).toBe(urls.size);
    for (const { url, alternates } of pages) {
      const [, lang, ...parts] = new URL(url).pathname.split("/");
      expect(url).toBe(alternates?.languages?.[lang]);
      const path = "/" + parts.join("/");
      expect(alternates?.languages?.["x-default"]).toBe(localizedUrl("nl", path));
      for (const locale of locales) {
        expect(alternates?.languages?.[locale]).toBe(localizedUrl(locale, path));
        expect(urls.has(localizedUrl(locale, path))).toBe(true);
      }
    }
  });

  it.each(locales)("lists the public guide, preview and ticket pages in %s", (locale) => {
    for (const page of ["/", "/leiden", "/leiden/places", "/sample", "/activiteiten"]) {
      expect(urls.has(localizedUrl(locale, page))).toBe(true);
    }
    for (const page of ["/map", "/plan", "/dashboard", "/account", "/films", "/login", "/routes/custom"]) {
      expect(urls.has(localizedUrl(locale, page))).toBe(false);
    }
    const ids = [];
    for (const item of publicEntities.filter(e => !e.seasonal && !e.aliasOf)) {
      const url = localizedUrl(locale, publicEntityPath(item));
      const publicPreview = Boolean(placePreview(item.sourceId));
      expect(urls.has(url), url).toBe(publicPreview);
      if (publicPreview) {
        ids.push(item.sourceId);
        expect(publicVisitTips[item.sourceId][locale].length).toBeGreaterThan(80);
      }
    }
    expect(Object.keys(publicVisitTips).sort()).toEqual(ids.sort());
    expect(ids).toEqual(expect.arrayContaining([...featuredPlaces]));
  });
});
