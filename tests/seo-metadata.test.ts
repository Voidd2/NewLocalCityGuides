import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GET as feed } from "../src/app/feed.xml/route";
import sitemap from "../src/app/sitemap";
import { blogPosts } from "../src/data/seo-content";
import { locales } from "../src/i18n/config";
import { betaEnabled } from "../src/lib/beta";
import { formatGuidePrice } from "../src/lib/product";
import { blogFeedPath, createDynamicMetadata, createPageMetadata, localizedUrl, SITE_URL } from "../src/lib/seo";

const pages = sitemap();
const readFeed = (path: string) => feed(new Request(SITE_URL + path));

describe("localized article feeds and search previews", () => {
  it.each(locales)("links readers directly to the %s feed and public stories", async (locale) => {
    const path = blogFeedPath(locale);
    const proxy = readFileSync("src/proxy.ts", "utf8");
    const [matcher] = JSON.parse(proxy.match(/matcher:\s*(\[[^\n]+\])/)![1]) as string[];
    expect(new RegExp("^" + matcher + "$").test(new URL(SITE_URL + path).pathname)).toBe(false);
    const response = readFeed(path);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/rss+xml");
    const xml = await response.text();
    expect(xml).toContain(`href="${SITE_URL}${path}" rel="self"`);
    expect(xml).toContain("<language>" + locale + "-");
    expect(xml.match(/<item>/g)).toHaveLength(blogPosts.length);
    const dates = [...xml.matchAll(/<pubDate>(.+?)<\/pubDate>/g)].map(match => Date.parse(match[1]));
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
    for (const post of blogPosts) {
      const url = localizedUrl(locale, "/blog/" + post.slug);
      expect(xml).toContain(`<link>${url}</link>`);
      expect(xml).toContain(`<guid isPermaLink="true">${url}</guid>`);
      expect(pages.some(page => page.url === url)).toBe(true);
      expect(xml).toContain(post.title[locale].split(/[&'"<>]/)[0]);
    }
  });

  it("preserves existing Dutch subscriptions for the default and unsupported languages", async () => {
    expect(blogFeedPath("nl")).toBe("/feed.xml");
    expect(await readFeed("/feed.xml?lang=fr").text()).toBe(await readFeed("/feed.xml").text());
  });

  it.each(locales)("keeps %s share metadata aligned with article dates and sitemap URLs", locale => {
    for (const post of blogPosts) {
      const path = "/blog/" + post.slug;
      const entry = pages.find(page => page.url === localizedUrl(locale, path))!;
      const meta = createDynamicMetadata({
        locale, path, title: post.title[locale], description: post.description[locale], image: post.image, index: true,
        article: { publishedAt: post.publishedAt, updatedAt: post.updatedAt, section: post.category[locale] },
      });
      expect(meta.alternates).toEqual({ canonical: entry.url, languages: entry.alternates?.languages });
      expect(meta.openGraph).toMatchObject({
        type: "article", url: entry.url, publishedTime: post.publishedAt, modifiedTime: post.updatedAt,
        section: post.category[locale], images: [{ url: SITE_URL + post.image, alt: post.title[locale] }],
      });
    }
    const pricing = createPageMetadata(locale, "pricing", "/pricing");
    if (betaEnabled) {
      expect(pricing.description).toMatch(/b[eè]ta/i);
      expect(pricing.description).not.toContain(formatGuidePrice(locale));
    } else {
      expect(pricing.description).toContain(formatGuidePrice(locale));
    }
    expect(pricing.openGraph).toMatchObject({ type: "website" });
    expect(createPageMetadata(locale, "dashboard", "/dashboard", { index: false }).robots)
      .toEqual({ index: false, follow: false });
  });

  it("preserves German diacritics in the page, Open Graph and Twitter metadata", () => {
    const keys = ["home", "routes", "map", "discover", "activities", "help", "pricing", "login",
      "account", "dashboard", "myRoutes", "customRoute", "privacy", "terms"] as const;
    for (const key of keys) {
      const meta = createPageMetadata("de", key);
      expect(JSON.stringify(meta)).not.toMatch(/[ÃÂ�]/);
      expect(meta.openGraph).toMatchObject({ title: meta.title, description: meta.description });
      expect(meta.twitter).toMatchObject({ title: meta.title, description: meta.description });
    }
    expect(createPageMetadata("de", "privacy").title).toBe("Datenschutzerklärung");
  });
});
