import { describe, expect, it } from "vitest";
import sitemap from "../src/app/sitemap";
import { leidenHub, leidenTrial, thingsToDo } from "../src/data/city-pages";
import { blogPosts, getBlogPost, getLanding, seoLandings } from "../src/data/seo-content";
import { publicRoutePreviews } from "../src/data/public-route-seo";
import { locales } from "../src/i18n/config";
import { localizedUrl } from "../src/lib/seo";
import { sampleView } from "../src/lib/sample-walk";

describe("Leiden editorial links", () => {
  const publicUrls = new Set(sitemap().map(({ url }) => url));

  it("makes every route preview reachable from a related public article", () => {
    const links = blogPosts.flatMap(post => post.sections.map(section =>
      section.preview ? section.preview.link.href : section.link?.href,
    ));
    for (const { slug } of publicRoutePreviews) expect(links).toContain("/routes/" + slug);
  });

  it("sends readers starting at De Waag or the Hortus to the full circuit", () => {
    const sections = getBlogPost("self-guided-walking-tour-leiden")!.sections;
    const start = sections.find(s => s.paragraphs.nl.some(p => p.includes("Waag") && p.includes("Hortus")));
    expect(start?.link?.href).toBe("/leiden-tours");
    const centre = sections.find(s => s.link?.href === "/routes/centrum-route");
    for (const locale of locales) {
      expect(start?.link?.label[locale]).toContain("13");
      expect(centre?.link?.label[locale]).toContain("9");
    }
  });

  it("recommends specific, reciprocal next reads for every article", () => {
    for (const post of blogPosts) {
      expect(new Set(post.related).size).toBe(2);
      expect(post.related).not.toContain(post.slug);
      for (const slug of post.related) {
        expect(getBlogPost(slug)?.related, slug).toContain(post.slug);
      }
    }
  });

  it("keeps all five paid itineraries behind their own public summaries", () => {
    const previews = blogPosts.flatMap((post) =>
      post.sections.filter((section) => section.preview).map(() => post.slug),
    );
    expect(previews.sort()).toEqual([
      "free-things-to-do-leiden",
      "leiden-in-one-day",
      "leiden-market-days-schaapsvishandel",
      "leiden-with-children",
      "weekend-in-leiden",
    ]);
  });

  it.each(locales)("links %s readers to published pages or the account trial", (locale) => {
    const links = [
      ...leidenHub.links.map(({ href, title }) => ({ href, label: title })),
      ...thingsToDo.ideas,
      ...seoLandings.flatMap((page) => [
        { href: page.primaryHref, label: page.primaryCta },
        { href: page.secondaryHref, label: page.secondaryCta },
      ]),
      ...[...blogPosts, ...seoLandings].flatMap((page) =>
        page.sections.flatMap((section) => [section.link, section.preview?.link]),
      ),
    ];
    for (const link of links) {
      if (!link) continue;
      expect(link.label[locale].trim().length, link.href).toBeGreaterThan(5);
      const url = localizedUrl(locale, link.href);
      if (link.href === "/trial") {
        expect(link.label[locale]).toBe(leidenTrial.start[locale]);
        expect(publicUrls.has(url)).toBe(false);
      } else if (link.label[locale] === leidenTrial.sample[locale]) {
        expect(link.href).toBe("/sample?view=story");
        expect(sampleView(new URL(url).search)).toEqual({ index: 0, reading: true });
        expect(publicUrls.has(localizedUrl(locale, "/sample"))).toBe(true);
        expect(publicUrls.has(url)).toBe(false);
      } else {
        expect(publicUrls.has(url), url).toBe(true);
      }
    }
  });

  it("separates the account trial from the public reading sample", () => {
    expect(getLanding("leiden-tours")).toMatchObject({
      primaryHref: "/trial",
      secondaryHref: "/sample?view=story",
      secondaryCta: leidenTrial.sample,
    });
    expect(thingsToDo.ideas.map(({ href }) => href)).toContain("/leiden-tours");
    const offers = [
      getLanding("leiden-tours")?.faq,
      getBlogPost("free-things-to-do-leiden")?.faq,
    ];
    for (const faq of offers) {
      expect(faq?.map(({ answer }) => answer)).toContainEqual(leidenTrial.offer);
    }
  });
});
