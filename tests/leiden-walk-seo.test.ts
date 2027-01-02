import { describe, expect, it } from "vitest";
import { leidenHub } from "../src/data/city-pages";
import { filmLengths } from "../src/data/film-selection";
import { publicRoutePreviews } from "../src/data/public-route-seo";
import { getBlogPost, getLanding } from "../src/data/seo-content";
import { betaEnabled } from "../src/lib/beta";
import { createDynamicMetadata, createPageMetadata, localizedUrl } from "../src/lib/seo";
import { leidenCircuit } from "../src/lib/walk-planner";

const walk = getLanding("leiden-tours")!;
const day = getLanding("city-guide-leiden")!;
const tips = getBlogPost("self-guided-walking-tour-leiden")!;
const path = "/" + walk.slug;

describe("Leiden walking tour search previews", () => {
  it("keeps the advertised film stops distinct from the separate route selection", () => {
    expect(new Set(leidenCircuit).size).toBe(13);
    for (const id of leidenCircuit) expect(filmLengths).toHaveProperty(id);
    expect(publicRoutePreviews.map(route => route.type).sort()).toEqual(["cycling", "walking", "walking"]);
  });

  it.each(["en", "de"] as const)("gives the %s walking tour its own search intent and a matching offer", locale => {
    const title = walk.title[locale];
    const description = walk.description[locale];
    const meta = createDynamicMetadata({ locale, title, description, path, index: true });
    const routePage = createPageMetadata(locale, "routes", "/routes");
    expect(title).toMatch(locale === "en" ? /Leiden walking tour/ : /Stadtrundgang durch Leiden/);
    expect(title).toMatch(/film/i);
    expect([leidenHub.title[locale], day.title[locale], tips.title[locale], routePage.title]).not.toContain(title);
    expect([leidenHub.description[locale], day.description[locale], tips.description[locale], routePage.description])
      .not.toContain(description);
    expect(meta.alternates?.canonical).toBe(localizedUrl(locale, path));
    expect(meta.openGraph).toMatchObject({ title, description, url: localizedUrl(locale, path) });
    expect(meta.twitter).toMatchObject({ title, description });
    expect(walk.intro[locale]).toContain("Koornbrug");
    for (const copy of [walk.intro[locale], description]) {
      expect(copy).toMatch(/free account|kostenlosen Konto/);
      if (betaEnabled) expect(copy).toMatch(/beta/i);
      else expect(copy).toMatch(/one (?:of the 13 stops|stop)|einer (?:der 13 Stationen|Station)/);
    }
    expect(day.secondaryHref).toBe(path);
    expect(day.secondaryCta[locale]).toContain("Leiden");
    const start = tips.sections.find(section => section.link?.href === path);
    expect(start?.link?.label[locale]).toContain("Leiden");
  });
});
