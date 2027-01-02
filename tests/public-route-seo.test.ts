import { describe, expect, it } from "vitest";
import sitemap from "../src/app/sitemap";
import { publicRoutePreviews } from "../src/data/public-route-seo";
import { locales } from "../src/i18n/config";
import { localizedUrl } from "../src/lib/seo";

const publicUrls = new Set(sitemap().map(({ url }) => url));

describe.each(locales)("Public routes in %s", locale => {
  it("distinguishes each Leiden itinerary and matches the distance on its card", () => {
    const titles = new Set<string>();
    for (const route of publicRoutePreviews) {
      const { title, metaDescription } = route.copy[locale];
      expect(title).toContain("Leiden");
      expect(titles.has(title)).toBe(false);
      titles.add(title);
      expect(metaDescription).toContain(locale === "en" ? route.distance.replace(",", ".") : route.distance);
    }
  });

  it("links each visitor tip to a translated public destination", () => {
    for (const { visitorTip, slug } of publicRoutePreviews) {
      const target = localizedUrl(locale, visitorTip.href);
      expect(publicUrls.has(target), target).toBe(true);
      expect(target).not.toBe(localizedUrl(locale, "/routes/" + slug));
      expect(visitorTip.label[locale].trim().length).toBeGreaterThan(0);
    }
  });
});
