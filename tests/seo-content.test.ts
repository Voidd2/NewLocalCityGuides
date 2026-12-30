import { describe, expect, it } from "vitest";
import { blogPosts, seoLandings } from "../src/data/seo-content";

const locales = ["nl", "en", "de"] as const;

describe("multilingual SEO content", () => {
  it("has unique landing and article slugs", () => {
    const slugs = [...seoLandings, ...blogPosts].map((entry) => entry.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("provides an uncropped portrait source and a separate wide preview for the blog grid", () => {
    for (const post of blogPosts) {
      const [width, height] = post.imageSize;
      expect(width).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(0);
      for (const locale of locales) expect(post.imageAlt[locale].trim(), post.slug).not.toBe("");
      if (height > width) {
        expect(post.thumbnail, post.slug).toBeTruthy();
        expect(post.thumbnail).not.toBe(post.image);
      }
    }
    expect(blogPosts.find(post => post.slug === "leiden-rainy-day")?.imageSize).toEqual([1845, 2200]);
  });

  it("contains complete metadata and article copy in every locale", () => {
    for (const entry of [...seoLandings, ...blogPosts]) {
      for (const locale of locales) {
        expect(entry.title[locale].length).toBeGreaterThan(20);
        expect(entry.description[locale].length).toBeGreaterThan(80);
        for (const section of entry.sections) {
          expect(section.heading[locale].length).toBeGreaterThan(8);
          expect(section.paragraphs[locale].join(" ").length).toBeGreaterThan(100);
        }
      }
    }
  });

  it("keeps the Schaapsvishandel market guide in every language", () => {
    const marketPost = blogPosts.find((post) => post.slug === "leiden-market-days-schaapsvishandel");
    expect(marketPost).toBeDefined();
    for (const locale of locales) {
      const content = marketPost!.sections.flatMap((section) => section.paragraphs[locale]).join(" ");
      expect(content).toContain("Schaapsvishandel");
      expect(content).toContain("1938");
    }
  });

  it("covers the priority trip-planning questions with visible multilingual answers", () => {
    const expected = [
      "leiden-with-children",
      "leiden-rainy-day",
      "free-things-to-do-leiden",
      "weekend-in-leiden",
      "best-museums-leiden",
    ];

    for (const slug of expected) {
      const post = blogPosts.find((entry) => entry.slug === slug);
      expect(post, slug).toBeDefined();
      expect(post!.faq?.length, slug).toBeGreaterThanOrEqual(2);
      expect(post!.sources?.length, slug).toBeGreaterThanOrEqual(1);
      for (const locale of locales) {
        for (const item of post!.faq ?? []) {
          expect(item.question[locale].length).toBeGreaterThan(15);
          expect(item.answer[locale].length).toBeGreaterThan(50);
        }
      }
    }
  });
});
