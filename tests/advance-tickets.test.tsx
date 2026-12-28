import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { AdvanceTickets } from "../src/components/activiteiten/AdvanceTickets";
import { ticketOrder } from "../src/data/affiliate-offers";
import { locales, type Locale } from "../src/i18n/config";
import config from "../content/affiliate-links.json";
import offices from "../content/ticket-offices.json";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

vi.mock("@/lib/auth-context", () => ({ useAuth: () => ({ user: null, isLoading: false }) }));

const translations = { nl, en, de };

function render(ids: string[], visited: string[] = [], locale: Locale = "en", priority?: string) {
  return renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={translations[locale]} timeZone="Europe/Amsterdam">
      <AdvanceTickets ids={ids} visited={visited} priority={priority} />
    </NextIntlClientProvider>,
  );
}

function products(html: string) {
  return Array.from(html.matchAll(/<a\b[^>]*data-product="([^"]+)"/g), match => match[1]);
}

describe("booking before arrival", () => {
  it.each(locales)("offers Naturalis on first selection and opens the ticket office in %s", locale => {
    const html = render(["L029"], [], locale);
    expect(html).toContain(translations[locale].tickets.advance);
    if (locale === "en") expect(html).toContain("Book your tickets in advance");
    expect(html).toContain("Naturalis");
    expect(html).toContain(translations[locale].tickets.chooseSlot + (locale === "de" ? " (EN)" : ""));
    expect(products(html)).toEqual(["L029"]);
    const url = new URL(html.match(/href="([^"]+)"/)![1].replaceAll("&amp;", "&"));
    expect(url.origin + url.pathname).toBe("https://tickets.naturalis.nl/Exhibitions/Register");
    expect(url.searchParams.get("ID")).toBe("64D20EE4-2C9A-EC11-A2E5-DE402710EDD8");
    expect(url.searchParams.get("language")).toBe(locale === "nl" ? "NL" : "EN");
    expect(html).not.toContain(translations[locale].tickets.disclose);
    expect(html).not.toContain("partner_id=");
  });

  it.each(locales)("uses visit wording when all stops use a reservation calendar in %s", locale => {
    const html = render(["L044", "L006", "L005"], [], locale);
    expect(html).toContain(translations[locale].tickets.advanceVisit);
    expect(html).toContain(translations[locale].tickets.reserveFree);
    expect(html).not.toContain(translations[locale].tickets.advance);
  });

  it("shows the first two bookable stops before expanding and promotes a later stop on resume", () => {
    const ids = ["L001", "S006", "L029", "L003", "L010", "L041"];
    const html = render(ids);
    expect(products(html.split("<details")[0])).toEqual(["L029", "L010"]);
    expect(html).toContain("Show 1 more stop");
    const resumed = render(ids, ["L029"]);
    expect(resumed).not.toContain("<details");
    expect(products(resumed)).toEqual(["L010", "L041"]);
  });

  it("brings a selected stop to the front without promoting a removed or visited one", () => {
    const ids = ["L010", "L041", "L029"];
    expect(products(render(ids, [], "en", "L029"))).toEqual(["L029", "L010", "L041"]);
    expect(products(render(ids, [], "en", "L025"))).toEqual(ids);
    expect(products(render(ids, ["S006"], "en", "L029"))).toEqual(["L010", "L041"]);
  });

  it("omits empty, outdoor-only and fully visited routes, including alternate IDs", () => {
    expect(render([])).toBe("");
    expect(render(["L001", "L003", "unknown"])).toBe("");
    expect(render(["L029", "S011", "L041"], ["S006", "L010", "L041"])).toBe("");
    expect(products(render(["S006", "L029", "L010", "L041"], ["L029"])).sort()).toEqual(["L010", "L041"]);
  });

  it("keeps one link per destination, even when several venues share a reservation calendar", () => {
    const ids = offices.flatMap(office => office.ids);
    expect(products(render([...ids, ...ids])).sort()).toEqual([...ticketOrder].sort());
  });

  it.each(locales)("tags the garden and cruise by product and language in %s", locale => {
    const labels = translations[locale].tickets;
    const html = render(["L001", "S011", "L010", "L041"], [], locale);
    expect(html).toContain(labels.advance);
    expect(html).toContain(labels.boat);
    expect(html.split(labels.disclose)).toHaveLength(3);
    expect(html.match(/data-calendar="/g)).toHaveLength(2);
    expect(html).toContain(labels.calendar.dates);
    expect(html).not.toMatch(/<iframe|widget\.getyourguide\.com|<script/);
    const links = html.match(/<a\b[^>]*data-product="[^"]+"[^>]*>/g) ?? [];
    expect(links).toHaveLength(2);
    for (const [id, product] of [["L010", "t416619"], ["L041", "t856364"]]) {
      const link = links.find(tag => tag.includes(`data-product="${id}"`))!;
      expect(link).toContain('target="_blank"');
      const rel = link.match(/rel="([^"]+)"/)?.[1].split(" ");
      expect(rel).toEqual(expect.arrayContaining(["sponsored", "noopener", "noreferrer"]));
      const url = new URL(link.match(/href="([^"]+)"/)![1].replaceAll("&amp;", "&"));
      expect(url.pathname).toContain("-" + product + "/");
      expect(url.searchParams.get("partner_id")).toBe(config.getYourGuide.partnerId);
      expect(url.searchParams.get("cmp")).toBe(`cws_planner_${product}_${locale}`);
    }
  });

  it.each(locales)("explains separate garden admission for the observatory in %s", locale => {
    const html = render(["L032"], [], locale);
    expect(html).toContain(translations[locale].tickets.observatoryEntry);
    expect(products(html).sort()).toEqual(["L010", "L032"]);
    expect(html).toContain("cmp=cws_planner_t416619_" + locale);
  });

  it("adds the garden only once for the observatory and respects previous visits", () => {
    expect(products(render(["L032", "S011", "S014"])).sort()).toEqual(["L010", "L032"]);
    expect(products(render(["S014"], ["S011"]))).toEqual(["L032"]);
    expect(render(["L032"], ["S014"])).toBe("");
  });
});
