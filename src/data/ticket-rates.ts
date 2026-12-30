import type { Locale } from "../i18n/config";
import type { TicketOffer } from "./affiliate-offers";

// Cents, checked 20 Dec 2026. GetYourGuide's final quote for 22 Dec differs
// from the rounded search price and the boat operator's rules for infants.
// See docs/research/leiden-ticket-check.md.
const partnerRates = {
  t416619: { adult: 1400, gardenChild: 600, gardenLittle: 0 },
  t856364: { adult: 1350, boatChild: 850 },
  // First available sailing on 13 March 2027, checked 28 December.
  t390018: { lakeAdult: 2450, lakeChild: 1950 },
} as const;

const venueRates = {
  L010: { adult: 1350, gardenChild: 600, gardenLittle: 0 },
  L041: { adult: 1350, boatChildDirect: 850, boatLittle: 0 },
  L024: { adult: 1600, museumChild: 0 },
  L032: { adult: 750, gardenChild: 750, gardenLittle: 0 },
} as const;

export function admissionFor({ id, product }: Pick<TicketOffer, "id" | "product">) {
  // Unknown reseller products must never inherit the venue's prices.
  if (product) return Object.hasOwn(partnerRates, product) ? partnerRates[product as keyof typeof partnerRates] : null;
  if (id === "L010" || id === "L041" || id === "L024" || id === "L032") return venueRates[id];
  return null;
}

export function ticketPrice(locale: Locale, cents: number) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}
