import { getVisibleSpots, type LocalSpot } from "../data/local-spots";
import { publicEntities, publicEntityPath, publicPathForSpot, type PublicEntity } from "../data/public-entities";
export { findPlaces, searchText } from "./find-places";
import type { Locale } from "../i18n/config";

export type DiscoveryItem = Pick<PublicEntity, "name" | "coords" | "image" | "address" | "tags"> & {
  id: string;
  href: string;
  kind: "location" | "spot";
  intro: string;
  section: PublicEntity["section"] | "event";
  category: string;
};

// A restaurant and a historical stop can occupy the same building.
export function walkingStarts(locale: Locale, now: Date) {
  return discoverPlaces(locale, now)
    .filter(p => p.coords)
    .map(({ id, name, category, kind }) => ({
      id,
      name: kind === "spot" && category === "restaurant" && !/\brestaurant\b/i.test(name)
        ? name + " · Restaurant" : name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

export function discoverPlaces(locale: Locale, now: Date): DiscoveryItem[] {
  const visible = getVisibleSpots(now);
  const byId = new Map(visible.map((s) => [s.id, s]));
  const items: DiscoveryItem[] = [];
  const used = new Set<string>();
  for (const entity of publicEntities) {
    if (entity.sourceKind === "spot" && (!byId.has(entity.sourceId) || entity.aliasOf)) continue;
    if (entity.spotId) used.add(entity.spotId);
    const category = byId.get(entity.spotId ?? "")?.category;
    items.push({
      id: entity.sourceId,
      kind: entity.sourceKind,
      section: category === "museum" ? "museums" : entity.section,
      href: publicEntityPath(entity),
      address: entity.address,
      name: entity.name,
      coords: entity.coords,
      image: entity.image,
      tags: entity.tags,
      intro: entity.intro[locale],
      category: category ?? entity.section,
    });
  }
  for (const spot of visible) {
    if (used.has(spot.id)) continue;
    if (spot.category === "evenement" || spot.category === "visboer") items.push(extra(spot, locale));
  }
  return items.sort((a, b) => Number(!!b.image) - Number(!!a.image));
}

function extra(spot: LocalSpot, locale: Locale): DiscoveryItem {
  return {
    id: spot.id,
    kind: "spot",
    category: spot.category,
    section: spot.category === "evenement" ? "event" : "local",
    name: spot.name,
    href: publicPathForSpot(spot),
    image: spot.image ?? null,
    coords: spot.coords,
    address: spot.address,
    intro: spot.description[locale].split("\n")[0].replaceAll("**", ""),
    tags: spot.tags,
  };
}
