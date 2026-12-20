import type { Locale } from "../i18n/config";

// Reviewed 2026-12-20. Prices in cents. Direct rates and the reseller's
// starting price have different sources, see docs/research/leiden-ticket-check.md.
export const hortusAdmission = {
  online: 1350,
  desk: 1400,
  children: 600,
  little: 0,
  pass: 0,
  students: 600,
  leiden: 0,
  staff: 600,
  friends: 0,
  vip: 1120,
  observatory: 750,
  getYourGuideFrom: 1400,
} as const;

export const otherAdmission = {
  L041: { boatAdult: 1350, senior: 1250, boatChild: 850, boatBaby: 0 },
  L024: { adult: 1600, museumChild: 0, pass: 0, cjp: 950 },
} as const;

export function ticketPrice(locale: Locale, cents: number) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}
