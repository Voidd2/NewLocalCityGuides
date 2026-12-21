import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { BlogPlaces } from "../src/components/seo/BlogPlaces";
import { PlaceCard } from "../src/components/ontdek/PlaceCard";
import { getBlogPlaces } from "../src/data/blog-places";
import { museumImages, museumIntro } from "../src/data/museum-intro";
import { getBlogPost } from "../src/data/seo-content";
import { locales } from "../src/i18n/config";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

vi.mock("@/i18n/navigation", () => ({ Link: "a" }));
vi.mock("@/data/blog-places", () => import("../src/data/blog-places"));
vi.mock("@/data/museum-intro", () => import("../src/data/museum-intro"));
vi.mock("@/data/archival-images", () => import("../src/data/archival-images"));
vi.mock("@/lib/place-previews", () => import("../src/lib/place-previews"));
vi.mock("@/lib/auth-context", () => ({ useAuth: () => ({ user: null, isLoading: false }) }));
vi.mock("@/lib/guide-navigation", () => import("../src/lib/guide-navigation"));
vi.mock("@/lib/use-walking-network", () => ({ loadWalkingNetwork: vi.fn() }));
vi.mock("@/lib/visit-journey", () => import("../src/lib/visit-journey"));
vi.mock("@/lib/live-departure", () => import("../src/lib/live-departure"));
vi.mock("@/components/activiteiten/JourneyPlanner", () => import("../src/components/activiteiten/JourneyPlanner"));

describe("museum previews for first-time visitors", () => {
  const slug = "best-museums-leiden";
  const places = getBlogPlaces(slug);
  const museumGuide = getBlogPost(slug)!;

  it("uses collection images for the four featured museums and preserves the entrance photos", () => {
    expect(places.map(({ id }) => id).sort()).toEqual(["L024", "L025", "L026", "L029"]);
    for (const { id, image } of places) {
      expect(museumImages[id]!.src).not.toBe(image);
      expect(existsSync("public" + museumImages[id]!.src)).toBe(true);
    }
  });

  it.each(locales)("gives visitors an explanation, ticket link and journey from their own start in %s", locale => {
    const copy = { nl, en, de }[locale];
    const action = { nl: "Bus of lopen", en: "Bus or walk", de: "Bus oder zu Fuß" }[locale];
    const answers = museumGuide.faq!.map(({ answer }) => answer[locale]).join(" ");
    expect(answers).toContain(action);
    expect(answers).not.toMatch(/Visit Leiden|Bahnhof|station/i);
    for (const member of [false, true]) {
      const markup = renderToStaticMarkup(
        <NextIntlClientProvider locale={locale} messages={copy} timeZone="Europe/Amsterdam">
          <BlogPlaces slug={slug} locale={locale} member={member} />
        </NextIntlClientProvider>,
      );
      expect(markup.match(/aria-haspopup="dialog"/g)).toHaveLength(places.length);
      for (const { id, href, shortDescriptionLocalized } of places) {
        expect(markup).toContain(museumIntro[id]![locale]);
        expect(markup).toContain(museumImages[id]!.alt[locale]);
        expect(markup).toContain(action);
        expect(markup).toContain(href + "#tickets");
        expect(markup).not.toContain(shortDescriptionLocalized[locale]);
      }
    }
    const card = renderToStaticMarkup(
      <NextIntlClientProvider locale={locale} messages={copy} timeZone="Europe/Amsterdam">
        <PlaceCard {...places[0]} label="Museum" />
      </NextIntlClientProvider>,
    );
    expect(card).toContain(museumIntro[places[0].id]![locale]);
    expect(card).toContain(places[0].href + "#tickets");
  });

  it("uses the ticket action for bookable stops in family, weekend and rainy-day articles", () => {
    for (const slug of ["leiden-with-children", "weekend-in-leiden", "leiden-rainy-day"]) {
      const markup = renderToStaticMarkup(
        <NextIntlClientProvider locale="nl" messages={nl} timeZone="Europe/Amsterdam">
          <BlogPlaces slug={slug} locale="nl" member={false} />
        </NextIntlClientProvider>,
      );
      expect(markup.match(/#tickets"/g)).toHaveLength(1);
      expect(markup.indexOf("Bus of lopen")).toBeGreaterThan(-1);
      expect(markup.indexOf("Bezoek en tickets")).toBeGreaterThan(markup.indexOf("Bus of lopen"));
    }
  });
});
