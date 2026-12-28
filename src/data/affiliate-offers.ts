import type { Locale } from "../i18n/config";
import config from "../../content/affiliate-links.json";
import offices from "../../content/ticket-offices.json";
import { availabilityFrame, resolveProduct } from "./ticket-policy.mjs";

export type Placement = "tickets" | "planner" | "route" | "place" | "story" | "map" | "sample" | "home" | "discover" | "blog" | "dashboard" | "calendar";
export type TicketKind = "water" | "garden" | "museum" | "tour" | "duo";
export type TicketOffer = {
  id: string;
  place: string;
  kind: TicketKind;
  product?: string;
  title: string;
  provider: string;
  href: string;
  sponsored: boolean;
  directLanguage?: string;
};

const tours = new Set(["L005", "L006", "L030", "L032", "L044"]);
export const catalogueOrder = [
  "L041",
  "L010",
  "L024",
  "L027",
  "L029",
  "kagerplassen",
  "L025",
  "L026",
  "L028",
  "L031",
  "L032",
  "L006",
  "L005",
  "L030",
  "S012",
  "L044",
];

// Only entries that have a corresponding stop in the city guide.
export const ticketOrder = catalogueOrder.filter(id => id !== "kagerplassen");

export function ticketFor(id: string, locale: Locale, placement: Placement): TicketOffer | null {
  // This seasonal sailing has a separate pier. It is not a ticket for the Beestenmarkt stop.
  if (id === "kagerplassen") {
    const product = "t390018";
    const merchant = resolveProduct(config, product, locale, placement);
    if (!merchant) return null;
    return {
      ...merchant, id, place: id, product, kind: "water",
      title: { nl: "Molentocht over de Kagerplassen", en: "Kaag Lakes windmill cruise", de: "Mühlenfahrt auf den Kagerplassen" }[locale],
    };
  }
  const bundle = id.startsWith("b");
  const link = config.links.find((l) =>
    bundle ? l.product === id : l.provider === "getYourGuide" && l.targetId === id,
  );
  const office = offices.find((o) => o.ids.includes(bundle ? (link?.targetId ?? "") : id));
  if (!office) return null;
  const place = office.ids[0];
  const directLanguage = office[locale] ? locale : office.en ? "en" : "nl";
  const direct = office[directLanguage]!;
  const product = link ?? config.links.find((l) => l.provider === "getYourGuide" && l.targetId === place);
  const merchant = product && resolveProduct(config, product.product, locale, placement);
  if (bundle && !merchant) return null;
  return {
    id: bundle ? id : place,
    place,
    title: office.name,
    kind: bundle
      ? "duo"
      : place === "L041"
        ? "water"
        : place === "L010"
          ? "garden"
          : tours.has(place)
            ? "tour"
            : "museum",
    provider:
      merchant?.provider ??
      (["L005", "L030"].includes(place) ? "Pieterskerk" : place === "L031" ? "Visit Leiden" : office.name),
    href: merchant?.href ?? direct,
    product: merchant ? product?.product : undefined,
    sponsored: merchant?.sponsored ?? false,
    directLanguage: !merchant && directLanguage !== locale ? directLanguage.toUpperCase() : undefined,
  };
}

export function calendarFor(offer: TicketOffer, locale: Locale): string | null {
  if (!offer.sponsored || offer.provider !== "GetYourGuide" || !offer.product) return null;
  if (!config.links.some(l => l.product === offer.product && l.targetId === offer.place)) return null;
  return availabilityFrame(config, offer.product, locale);
}

/** Sales belong to a venue, even when a route contains both a map pin and a story for it. */
export function advanceOffers(ids: readonly string[], locale: Locale, visited: readonly string[] = [], placement: Placement = "planner") {
  const seen = new Set(visited.map(id => ticketFor(id, locale, placement)?.place));
  const offers: TicketOffer[] = [];
  function add(id: string) {
    const offer = ticketFor(id, locale, placement);
    if (!offer || offer.kind === "duo" || seen.has(offer.place)) return;
    seen.add(offer.place);
    offers.push(offer);
    // The Observatory dome tour does not include entry to the botanical garden.
    if (offer.place === "L032") add("L010");
  }
  ids.forEach(add);
  return offers;
}

export const recommendations: Record<string, string[]> = {
  "centrum-route": ["L010", "L025", "L041"],
  "buiten-de-stad": ["L010", "L029", "L027"],
  "markt-en-ambacht": ["L024", "L041", "L026"],
  home: ["L041", "L010", "L024"],
};
