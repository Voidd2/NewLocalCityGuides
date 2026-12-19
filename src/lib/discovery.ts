import { getVisibleSpots, type LocalSpot } from "../data/local-spots";
import { publicEntities, publicEntityPath, publicPathForSpot, type PublicEntity } from "../data/public-entities";
import { haversineMeters, type GeoPoint } from "./route-engine";
import type { Locale } from "../i18n/config";

export type DiscoveryItem = Pick<PublicEntity, "name" | "coords" | "image" | "address" | "tags"> & {
  id: string;
  href: string;
  kind: "location" | "spot";
  intro: string;
  section: PublicEntity["section"] | "event";
  category: string;
};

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

export function searchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function findPlaces(
  items: DiscoveryItem[],
  query: string,
  category: string,
  saved: Set<string>,
  origin?: GeoPoint | null,
) {
  const terms = searchText(query).split(/\s+/);
  const filtered = items.filter((item) => {
    if (
      category === "saved"
        ? !saved.has(item.id)
        : category && category !== "alle" && category !== item.section && category !== item.category
    )
      return false;
    const target = searchText([item.name, item.address, ...item.tags, item.intro].join(" "));
    return terms.every((term) => target.includes(term));
  });
  const result = filtered.map((item) => ({
    ...item,
    distance: origin && item.coords ? haversineMeters(origin, item.coords) : Infinity,
  }));
  if (origin) result.sort((a, b) => a.distance - b.distance);
  else if (query.trim())
    result.sort(
      (a, b) =>
        Number(searchText(b.name).includes(searchText(query))) -
        Number(searchText(a.name).includes(searchText(query))),
    );
  return result;
}
