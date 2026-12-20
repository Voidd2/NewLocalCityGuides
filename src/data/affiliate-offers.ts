import type { Locale } from "../i18n/config";
import config from "../../content/affiliate-links.json";
import offices from "../../content/ticket-offices.json";
import { resolveProduct } from "./ticket-policy.mjs";

export type Placement = "tickets" | "route" | "place" | "story" | "map" | "sample" | "home";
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
  direct?: string;
  directLanguage?: string;
};

const tours = new Set(["L005", "L006", "L030", "L032", "L044"]);
export const ticketOrder = [
  "L041",
  "L010",
  "L024",
  "b13768",
  "L027",
  "b263387",
  "L029",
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

export function ticketFor(id: string, locale: Locale, placement: Placement): TicketOffer | null {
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
    direct: !bundle && merchant ? direct : undefined,
    directLanguage: !bundle && directLanguage !== locale ? directLanguage.toUpperCase() : undefined,
  };
}

export const recommendations: Record<string, string[]> = {
  "centrum-route": ["L010", "L025", "L041"],
  "buiten-de-stad": ["L029", "L027", "S012"],
  "markt-en-ambacht": ["L024", "L041", "L026"],
  home: ["L041", "L010", "L024"],
};
