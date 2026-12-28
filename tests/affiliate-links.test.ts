import { describe, expect, it } from "vitest";
import { validateAffiliateConfig } from "../scripts/check-affiliate-links.mjs";
import { availabilityFrame, resolveProduct } from "../src/data/ticket-policy.mjs";
import { calendarFor, ticketOrder, ticketFor, recommendations } from "../src/data/affiliate-offers";
import config from "../content/affiliate-links.json";
import offices from "../content/ticket-offices.json";
import { publicEntities } from "../src/data/public-entities";
import { localSpots } from "../src/data/local-spots";
import { admissionFor, ticketPrice } from "../src/data/ticket-rates";
import { locations } from "../src/data/locations";
import nl from "../messages/nl.json";
import de from "../messages/de.json";
import en from "../messages/en.json";

const languages = { nl, en, de };
describe("Ticket products and partner approval", () => {
  it.each(["nl", "de", "en"] as const)("keeps venue prices and reseller prices separate for %s", (locale) => {
    const labels = languages[locale].tickets;
    const garden = ticketFor("L010", locale, "tickets")!;
    const boat = ticketFor("L041", locale, "tickets")!;
    expect(admissionFor(garden)).toEqual({ adult: 1400, gardenChild: 600, gardenLittle: 0 });
    expect(admissionFor(boat)).toEqual({ adult: 1350, boatChild: 850 });
    expect(admissionFor({ id: "L010" })?.adult).toBe(1350);
    expect(admissionFor({ id: "L041" })).toEqual({ adult: 1350, boatChildDirect: 850, boatLittle: 0 });
    expect(admissionFor({ id: "L024" })).toEqual({ adult: 1600, museumChild: 0 });
    expect(admissionFor({ id: "L032" })).toEqual({ adult: 750, gardenChild: 750, gardenLittle: 0 });
    expect(admissionFor({ id: "L010", product: "b13768" })).toBeNull();
    expect(ticketPrice(locale, 850)).toContain(locale === "en" ? "8.50" : "8,50");
    for (const id of ticketOrder) {
      for (const offer of [{ id }, ticketFor(id, locale, "tickets")!]) {
        for (const key of Object.keys(admissionFor(offer) ?? {})) {
          expect(labels.rates).toHaveProperty(key);
        }
      }
    }
    expect(labels.partnerCta).toContain("GetYourGuide");
    expect(JSON.stringify(labels)).not.toMatch(/VriendenLoterij|CJP|LU-Card|Museumkaart|ICOM|65\+/i);
    for (const offer of [garden, boat]) {
      expect(offer.provider).toBe("GetYourGuide");
      expect(offer).not.toHaveProperty("direct");
      expect(offer.directLanguage).toBeUndefined();
      expect(new URL(offer.href).pathname).toContain("-" + offer.product + "/");
    }
  });
  it("accepts verified destination links and an empty catalog", () => {
    expect(validateAffiliateConfig(config)).toEqual([]);
    expect(validateAffiliateConfig({ ...config, links: [] })).toEqual([]);
  });
  it("keeps checked products separate from approved commission", () => {
    const test = { ...config, getYourGuide: { partnerId: "ABC1234", websiteApprovedFor: null } };
    const plain = resolveProduct(test, "t416619", "nl", "place")!;
    expect(plain.sponsored).toBe(false);
    expect(new URL(plain.href).search).toBe("");
    const verified = { ...test, getYourGuide: { ...test.getYourGuide, websiteApprovedFor: "ABC1234" } };
    const paid = resolveProduct(verified, "t416619", "nl", "place")!;
    expect(paid.sponsored).toBe(true);
    expect(new URL(paid.href).searchParams.get("partner_id")).toBe("ABC1234");
    expect(paid.href).toContain("cmp=cws_place_t416619_nl");
    expect(paid.href).not.toContain("travel_agent");
    expect(resolveProduct(verified, "t416619", "nl", "one-visitor-id")?.href).not.toContain("visitor");
    const wrong = { ...verified, getYourGuide: { partnerId: "NEW1234", websiteApprovedFor: "ABC1234" } };
    expect(validateAffiliateConfig(wrong)).not.toEqual([]);
    expect(resolveProduct(wrong, "t416619", "nl", "map")?.sponsored).toBe(false);
  });
  it("keeps a second vendor independent", () => {
    const active = {
      ...config,
      tiqets: { partnerId: "test-partner", websiteApprovedFor: "test-partner" },
      links: config.links.map((item) => item.product === "b263387" ? { ...item, status: "verified" } : item),
    };
    const offer = resolveProduct(active, "b263387", "de", "tickets")!;
    expect(offer.sponsored).toBe(true);
    expect(new URL(offer.href).search).toBe("?partner=test-partner");
    expect(resolveProduct(active, "t856364", "de", "tickets")!.href).not.toContain("test-partner");
  });
  it.each(["t416619", "t856364", "t390018"])("matches the account's website link template for %s", (product) => {
    const setup = {
      ...config,
      getYourGuide: { partnerId: "ABC1234", websiteApprovedFor: "ABC1234", linkMode: "travel_agent" },
    };
    const link = resolveProduct(setup, product, "nl", "tickets")!;
    expect(link.href).toBe(
      config.links.find((l) => l.product === product)!.urls.nl +
        "?partner_id=ABC1234&utm_medium=travel_agent&travel_agent=1&cmp=cws_tickets_" +
        product +
        "_nl",
    );
  });
  it.each(["nl", "de", "en"] as const)("limits calendars and campaigns to reviewed activities in %s", locale => {
    for (const [id, product] of [["L010", "t416619"], ["L041", "t856364"], ["kagerplassen", "t390018"]]) {
      for (const placement of ["tickets", "discover", "blog", "dashboard", "map", "planner", "route", "home", "place", "story", "sample"] as const) {
        const offer = ticketFor(id, locale, placement)!;
        const link = new URL(offer.href);
        expect(link.searchParams.get("cmp")).toBe(`cws_${placement}_${product}_${locale}`);
        const calendar = new URL(calendarFor(offer, locale)!);
        expect(calendar.origin + calendar.pathname).toBe("https://widget.getyourguide.com/default/availability.frame");
        expect(Object.fromEntries(calendar.searchParams)).toEqual({
          tour_id: product.slice(1), locale_code: { nl: "nl-NL", de: "de-DE", en: "en-US" }[locale],
          currency: "EUR", widget: "availability", variant: "vertical",
          partner_id: config.getYourGuide.partnerId, cmp: `cws_calendar_${product}_${locale}`,
          website: "https://citywalkstories.com",
        });
        expect(calendarFor({ ...offer, place: "L029" }, locale)).toBeNull();
        expect(calendarFor({ ...offer, sponsored: false }, locale)).toBeNull();
      }
      const paused = { ...config, getYourGuide: { ...config.getYourGuide, websiteApprovedFor: null } };
      expect(availabilityFrame(paused, product, locale)).toBeNull();
    }
    expect(calendarFor(ticketFor("L029", locale, "tickets")!, locale)).toBeNull();
    expect(availabilityFrame(config, "b13768", locale)).toBeNull();
    const lake = ticketFor("kagerplassen", locale, "tickets")!;
    expect(admissionFor(lake)).toEqual({ lakeAdult: 2450, lakeChild: 1950 });
    expect(languages[locale].tickets.desc.kagerplassen).toContain("Haven 14");
    expect(recommendations["buiten-de-stad"]).toContain("L010");
  });
  it.each([
    "https://www.getyourguide.com/leiden-l1275/",
    "http://www.getyourguide.com/nl-nl/leiden-l1275/wrong-t416619/",
    "https://www.getyourguide.com.evil.example/nl-nl/leiden-l1275/x-t416619/",
    "https://www.getyourguide.com/nl-nl/leiden-l1275/x-t123456/",
    "https://www.getyourguide.com/nl-nl/leiden-l1275/x-t416619/?partner_id=another",
    "https://www.getyourguide.com/nl-nl/leiden-l1275/x-t416619/#hide",
  ])("rejects unapproved, generic or pre-tagged destinations %s", (url) => {
    const bad = structuredClone(config);
    bad.links[0].urls.nl = url;
    expect(validateAffiliateConfig(bad).join(" ")).toContain("exact activity");
    expect(resolveProduct(bad, "t416619", "nl", "tickets")).toBeNull();
  });
  it("rejects missing review date, duplicates, wrong venue, drafts and disabled offers", () => {
    for (const patch of [
      { checkedAt: "2026-02-31" },
      { checkedAt: null },
      { targetId: "L001" },
      { status: "draft" },
      { status: "disabled" },
    ]) {
      const test = { ...config, links: [{ ...config.links[0], ...patch }] };
      expect(resolveProduct(test, "t416619", "en", "route")).toBeNull();
      if (!("status" in patch)) expect(validateAffiliateConfig(test).length).toBeGreaterThan(0);
    }
    const duplicate = { ...config, links: [...config.links, config.links[0]] };
    expect(validateAffiliateConfig(duplicate)).toContain("Duplicate product.");
    expect(resolveProduct(duplicate, "t416619", "nl", "place")).toBeNull();
  });
  it.each(["b13768", "b263387"])("omits expired cruise packages (%s) in every language", (id) => {
    expect(ticketOrder).not.toContain(id);
    for (const locale of ["nl", "de", "en"] as const) {
      expect(ticketFor(id, locale, "tickets")).toBeNull();
      expect(ticketFor("L010", locale, "tickets")?.product).toBe("t416619");
    }
  });
  it("matches the real city records, including local aliases", () => {
    const ids = offices.flatMap((o) => o.ids);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect([...locations, ...localSpots].some((x) => x.id === id)).toBe(true);
      const office = offices.find((o) => o.ids.includes(id))!;
      expect(ticketFor(id, "nl", "place")?.id).toBe(office.ids[0]);
      for (const path of [office.nl, office.en, office.de].filter(Boolean)) {
        const url = new URL(path!);
        expect(url.protocol).toBe("https:");
        if (office.ids[0] === "L029") {
          expect(url.href).toBe("https://tickets.naturalis.nl/Exhibitions/Register?ID=64D20EE4-2C9A-EC11-A2E5-DE402710EDD8&refresh=y&language=" + (path === office.nl ? "NL" : "EN"));
        } else {
          expect(url.search).toBe("");
        }
      }
    }
    expect(ticketFor("S011", "nl", "place")).toEqual(ticketFor("L010", "nl", "place"));
    expect(ticketFor("L001", "nl", "story")).toBeNull();
  });
  it.each(["nl", "en", "de"] as const)("has local copy and a public detail page for each %s option", (lang) => {
    for (const id of ticketOrder) {
      const offer = ticketFor(id, lang, "tickets")!;
      expect(offer?.href).toMatch(/^https:\/\//);
      expect(publicEntities.find((e) => e.sourceId === offer.place)).toBeDefined();
      expect(languages[lang].tickets.desc).toHaveProperty(id);
      if (offer.sponsored) expect(offer.provider).toMatch(/^(GetYourGuide|Tiqets)$/);
    }
    for (const ids of Object.values(recommendations))
      expect(ids.every((id) => ticketOrder.includes(id))).toBe(true);
  });
});
