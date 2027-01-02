import { describe, expect, it } from "vitest";
import sitemap from "../src/app/sitemap";
import { blogParagraphParts, getBlogPlaces } from "../src/data/blog-places";
import { publicEntities, publicEntityPath } from "../src/data/public-entities";
import { blogPosts } from "../src/data/seo-content";
import { locales } from "../src/i18n/config";
import { placePreview } from "../src/lib/place-previews";
import { localizedUrl } from "../src/lib/seo";

describe("Public links inside Leiden articles", () => {
  const indexed = new Set(sitemap().map(({ url }) => url));
  const expected = publicEntities.filter(place => placePreview(place.sourceId)).map(publicEntityPath);

  it.each(locales)("links each public attraction from relevant %s copy or a place card", locale => {
    const destinations = new Set<string>();
    for (const post of blogPosts) {
      for (const place of getBlogPlaces(post.slug)) {
        if (placePreview(place.id)) destinations.add(place.href);
      }
      const links: string[] = [];
      for (const section of post.sections) {
        if (section.preview) continue;
        for (const paragraph of section.paragraphs[locale]) {
          const parts = blogParagraphParts(post.slug, locale, paragraph);
          expect(parts.map(part => typeof part === "string" ? part : part.label).join("")).toBe(paragraph);
          for (const part of parts) {
            if (typeof part === "string") continue;
            expect(part.label.length).toBeGreaterThan(4);
            expect(indexed.has(localizedUrl(locale, part.href)), part.href).toBe(true);
            links.push(part.href);
            destinations.add(part.href);
          }
        }
      }
      expect(new Set(links).size, post.slug).toBe(links.length);
    }
    expect([...destinations].sort()).toEqual([...expected].sort());
  });
});
