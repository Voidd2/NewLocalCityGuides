import { locations } from "./locations";
import { getPublicEntityForLocation, publicEntities, publicEntityPath } from "./public-entities";
import { placePreview } from "../lib/place-previews";
import type { Locale } from "../i18n/config";

// Keep article text readable in feeds. Only these editorial mentions become
// links, only in the article body, and only while a public preview exists.
const articleMentions: Record<string, Record<string, string | Record<Locale, string>>> = {
  "leiden-with-children": { L029: "Naturalis", S012: "CORPUS" },
  "leiden-rainy-day": { L030: "Pilgrim Museum", L031: "Young Rembrandt Studio" },
  "free-things-to-do-leiden": { L005: "Gravensteen", L044: "Leids Weeshuis" },
  "weekend-in-leiden": {
    L032: "Oude Sterrewacht",
    L041: { nl: "rondvaart door Leiden", en: "Leiden canal cruise", de: "Grachtenfahrt durch Leiden" },
  },
  "best-museums-leiden": { L027: "Wereldmuseum", L028: "SieboldHuis" },
};

export function blogParagraphParts(slug: string, locale: Locale, text: string) {
  const parts: (string | { label: string; href: string })[] = [];
  const matches = Object.entries(articleMentions[slug] ?? {}).flatMap(([id, name]) => {
    const label = typeof name === "string" ? name : name[locale];
    const start = text.indexOf(label);
    if (start < 0 || !placePreview(id)) return [];
    const place = publicEntities.find(entity => entity.sourceId === id);
    return place ? [{ start, label, href: publicEntityPath(place) }] : [];
  });
  let cursor = 0;
  for (const { start, label, href } of matches.sort((a, b) => a.start - b.start)) {
    if (start < cursor) continue;
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push({ label, href });
    cursor = start + label.length;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

// Use existing location records: no duplicate coordinates, routes or invented photography.
export const blogPlaceIds: Record<string, string[]> = {
  "leiden-in-one-day": ["L001", "L006"],
  "self-guided-walking-tour-leiden": ["L003", "L008"],
  "leiden-market-days-schaapsvishandel": ["L002", "L003"],
  "leiden-with-children": ["L001", "L010"],
  "leiden-rainy-day": ["L006", "L014"],
  "free-things-to-do-leiden": ["L001", "L008"],
  "weekend-in-leiden": ["L003", "L010"],
  "best-museums-leiden": ["L024", "L029", "L025", "L026"],
};

export function getBlogPlaces(slug: string) {
  return (blogPlaceIds[slug] ?? []).flatMap(id => {
    const place = locations.find(item => item.id === id);
    const entity = place && getPublicEntityForLocation(place);
    return place?.image && place.coords && entity ? [{ ...place, image: place.image, coords: place.coords, href: publicEntityPath(entity) }] : [];
  });
}
