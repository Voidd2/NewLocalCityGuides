import { describe, expect, it } from "vitest";
import sitemap from "../src/app/sitemap";
import { publicEntities, publicEntityPath } from "../src/data/public-entities";
import { getBlogPost } from "../src/data/seo-content";
import { visitSearch } from "../src/data/visit-search";
import { locales } from "../src/i18n/config";
import { placePreview } from "../src/lib/place-previews";
import { localizedUrl } from "../src/lib/seo";

describe("Leiden visit search results and onward links", () => {
  const places = publicEntities.filter(e => !e.aliasOf && !e.seasonal && placePreview(e.sourceId));
  const pages = new Set(sitemap().map(page => page.url));

  it("only describes the public locations", () => {
    expect(Object.keys(visitSearch).sort()).toEqual(places.map(p => p.sourceId).sort());
  });

  it.each(locales)("gives every %s place distinct public copy and two relevant, indexable destinations", locale => {
    const titles = new Set<string>();
    const snippets = new Set<string>();
    for (const { sourceId } of places) {
      const listing = visitSearch[sourceId]!;
      const { title, description } = listing[locale];
      expect(title, sourceId).toContain("Leiden");
      expect(description.length, sourceId).toBeGreaterThan(75);
      expect(description.length, sourceId).toBeLessThanOrEqual(165);
      expect(description, sourceId).not.toMatch(/Texel|\/api\/|\.mp4|\.vtt|€|\{\w+\}/);
      titles.add(title);
      snippets.add(description);
      expect(listing.pair).not.toBe(sourceId);
      const pair = places.find(p => p.sourceId === listing.pair)!;
      expect(pages.has(localizedUrl(locale, publicEntityPath(pair)))).toBe(true);
      const post = getBlogPost(listing.article)!;
      expect(post.title[locale].trim().length).toBeGreaterThan(5);
      expect(pages.has(localizedUrl(locale, "/blog/" + post.slug))).toBe(true);
    }
    expect(titles.size).toBe(places.length);
    expect(snippets.size).toBe(places.length);
  });
});
