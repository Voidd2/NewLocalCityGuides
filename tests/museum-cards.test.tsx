import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { BlogPlaces } from "../src/components/seo/BlogPlaces";
import { PlaceCard } from "../src/components/ontdek/PlaceCard";
import { TicketLink } from "../src/components/activiteiten/Tickets";
import { VisitActions } from "../src/components/activiteiten/VisitActions";
import { getBlogPlaces } from "../src/data/blog-places";
import { museumImages, museumIntro } from "../src/data/museum-intro";
import { getBlogPost } from "../src/data/seo-content";
import { locales } from "../src/i18n/config";
import config from "../content/affiliate-links.json";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

vi.mock("@/i18n/navigation", () => ({ Link: "a" }));
vi.mock("@/data/blog-places", () => import("../src/data/blog-places"));
vi.mock("@/data/affiliate-offers", () => import("../src/data/affiliate-offers"));
vi.mock("@/data/ticket-rates", () => import("../src/data/ticket-rates"));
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

  it("preserves local details and transport alongside direct partner tickets on family and weekend articles", () => {
    for (const slug of ["leiden-with-children", "weekend-in-leiden", "leiden-rainy-day"]) {
      const markup = renderToStaticMarkup(
        <NextIntlClientProvider locale="nl" messages={nl} timeZone="Europe/Amsterdam">
          <BlogPlaces slug={slug} locale="nl" member={false} />
        </NextIntlClientProvider>,
      );
      expect(markup).toContain("Bus of lopen");
      if (slug === "leiden-rainy-day") {
        expect(markup.match(/#tickets"/g)).toHaveLength(1);
        expect(markup).toContain("Bezoek en tickets");
        expect(markup).not.toContain("partner_id=");
      } else {
        const garden = getBlogPlaces(slug).find(place => place.id === "L010")!;
        expect(markup).toContain(`href="${garden.href}"`);
        expect(markup).not.toContain("#tickets");
        expect(markup).toContain("cmp=cws_blog_t416619_nl");
        expect(markup).toContain(nl.tickets.disclose);
        expect(markup).toContain(nl.tickets.partnerCta);
      }
    }
  });

  it.each(locales)("links straight to the matching partner product on Discover and the map in %s", locale => {
    const copy = { nl, en, de }[locale];
    for (const [id, product, name] of [
      ["L010", "t416619", "Hortus Botanicus"],
      ["L041", "t856364", "Beestenmarkt"],
    ]) {
      const href = "/place/" + id;
      const views = [
        ["discover", <PlaceCard key="photo" id={id} href={href} label="Leiden" name={name} image={null} />],
        ["discover", <VisitActions key="preview" id={id} href={href} locale={locale} name={name} placement="discover" />],
        ["map", <TicketLink key="map" id={id} />],
      ] as const;
      for (const [placement, view] of views) {
        const html = renderToStaticMarkup(
          <NextIntlClientProvider locale={locale} messages={copy} timeZone="Europe/Amsterdam">
            {view}
          </NextIntlClientProvider>,
        );
        const links = html.match(/<a\b[^>]*data-product="[^"]+"[^>]*>/g) ?? [];
        expect(links).toHaveLength(1);
        const url = new URL(links[0].match(/href="([^"]+)"/)![1].replaceAll("&amp;", "&"));
        expect(url.pathname).toContain("-" + product + "/");
        expect(url.searchParams.get("partner_id")).toBe(config.getYourGuide.partnerId);
        expect(url.searchParams.get("cmp")).toBe(`cws_${placement}_${product}_${locale}`);
        expect(links[0]).toContain('target="_blank"');
        expect(links[0]).toContain('rel="sponsored noopener noreferrer"');
        expect(html).toContain(copy.tickets.disclose);
        expect(html).toContain(copy.tickets.partnerCta);
        expect(html).not.toContain("#tickets");
        if (view.key === "preview") expect(html).toContain('aria-haspopup="dialog"');
        if (view.key === "photo") expect(html).toContain(`href="${href}"`);
        if (id === "L041" && view.key !== "preview") {
          expect(html).toContain(copy.tickets.boat);
          expect(html).toContain("Blauwpoortsbrug 1");
        }
      }
    }
  });

  it("uses the same garden offer for the local pin and keeps unpartnered map links internal", () => {
    const render = (id?: string) => renderToStaticMarkup(
      <NextIntlClientProvider locale="en" messages={en} timeZone="Europe/Amsterdam">
        <TicketLink id={id} />
      </NextIntlClientProvider>,
    );
    expect(render("S011")).toBe(render("L010"));
    expect(render("L029")).toContain('href="/activiteiten#L029"');
    expect(render("L029")).not.toContain(en.tickets.disclose);
    expect(render("L001")).toBe("");
    expect(render()).toContain('href="/activiteiten"');
  });
});
