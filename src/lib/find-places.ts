import { haversineMeters, type GeoPoint } from "./route-engine";
import type { DiscoveryItem } from "./discovery";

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
