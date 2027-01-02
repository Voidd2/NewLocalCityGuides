import { afterEach, describe, expect, it, vi } from "vitest";
import { locales } from "../src/i18n/config";
import { formatGuidePrice } from "../src/lib/product";

async function publicSite(beta: boolean) {
  vi.stubEnv("NEXT_PUBLIC_CWS_BETA", beta ? "1" : "0");
  vi.resetModules();
  const { leidenTrial, leidenHub, thingsToDo } = await import("../src/data/city-pages");
  const { getLanding, getBlogPost } = await import("../src/data/seo-content");
  const { filmCopy } = await import("../src/components/location/film-copy");
  const { createPageMetadata } = await import("../src/lib/seo");
  const sitemap = (await import("../src/app/sitemap")).default();
  const short = await (await import("../src/app/llms.txt/route")).GET().text();
  const full = await (await import("../src/app/llms-full.txt/route")).GET().text();
  return {
    leidenTrial, leidenHub, thingsToDo, filmCopy, createPageMetadata, sitemap, short, full,
    tours: getLanding("leiden-tours")!,
    article: getBlogPost("free-things-to-do-leiden")!,
    walk: getBlogPost("self-guided-walking-tour-leiden")!,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Leiden beta publishing", () => {
  it("uses the same offer for help, walking articles, visible FAQs and the FAQ schema source", async () => {
    const active = await publicSite(true);
    const regular = await publicSite(false);
    for (const locale of locales) {
      const offer = active.leidenTrial.offer[locale];
      expect(offer).toContain("13");
      expect(offer).toContain("20");
      expect(offer).toMatch(/apart|separately|separat/);
      expect(active.leidenHub.guide[locale]).toBe(offer);
      for (const text of [offer, active.leidenHub.description[locale], active.thingsToDo.ideas[0].text[locale],
        active.tours.intro[locale], active.tours.description[locale], active.filmCopy[locale].note]) {
        expect(text).toMatch(/b[eè]ta/i);
        expect(text).toMatch(/gratis account|free account|kostenlosen Konto/);
      }
      for (const page of [active.tours, active.article]) {
        expect(page.faq?.map(({ answer }) => answer[locale])).toContain(offer);
      }
      expect(active.walk.sections[0].paragraphs[locale]).toContain(offer);
      expect(regular.leidenTrial.offer[locale]).toMatch(/betaalde gids|paid guide|kostenpflichtigen Stadtführer/);
      expect(regular.filmCopy[locale].note).toMatch(/betaalde gids|paid guide|kostenpflichtigen Stadtführer/);
    }
    const publicContent = JSON.stringify([active.leidenHub, active.leidenTrial, active.tours, active.filmCopy]);
    expect(publicContent).not.toMatch(/proefhalte|trial stop|one free stop|Probestation|betaalde gids|paid guide|kostenpflichtig/i);
  });

  it("preserves the sitemap, canonical URLs, alternates, titles and robots on either side of the switch", async () => {
    const regular = await publicSite(false);
    const active = await publicSite(true);
    expect(active.sitemap).toEqual(regular.sitemap);
    expect(active.tours).toMatchObject({
      primaryHref: regular.tours.primaryHref, secondaryHref: regular.tours.secondaryHref, title: regular.tours.title,
    });
    for (const locale of locales) {
      const pricing = regular.createPageMetadata(locale, "pricing", "/pricing");
      expect(pricing.description).toContain(formatGuidePrice(locale));
      for (const key of ["home", "routes", "pricing"] as const) {
        const path = key === "home" ? "" : "/" + key;
        const original = regular.createPageMetadata(locale, key, path);
        const page = active.createPageMetadata(locale, key, path);
        expect(page.alternates).toEqual(original.alternates);
        expect(page.robots).toEqual(original.robots);
        expect(page.title).toEqual(original.title);
        expect(page.description).toMatch(/b[eè]ta/i);
        expect(page.description).not.toContain(formatGuidePrice(locale));
        expect(page.openGraph).toMatchObject({ description: page.description, title: page.title });
        expect(page.twitter).toMatchObject({ description: page.description, title: page.title });
      }
    }
  });

  it("keeps the existing public catalogue URLs and excludes account-only links", async () => {
    const regular = await publicSite(false);
    const active = await publicSite(true);
    for (const file of ["short", "full"] as const) {
      expect(active[file].match(/https?:\/\/\S+/g)).toEqual(regular[file].match(/https?:\/\/\S+/g));
      expect(active[file]).toContain(active.leidenTrial.offer.en);
      expect(active[file]).toContain("account-only");
      expect(active[file]).not.toMatch(/not on sale yet|paid stories|purchased routes|free trial|\.mp4\b|\/api\/|\/dashboard\b/);
      expect(regular[file]).toContain("The full guide is not on sale yet.");
      expect(regular[file]).toContain(regular.leidenTrial.offer.en);
    }
  });
});
