import { locations } from "../data/locations";
import { tastingStops, tastingOpen, type TastingKind, type TastingStop } from "../data/tastings";
import { haversineMeters, type GeoPoint } from "./route-engine";
import { getRoutePlaceById } from "./route-places";
import { improve, type WalkingNetwork } from "./walking-network";

// One circuit, in walking order on the Leiden street network. Rotate it at the
// visitor's first stop so starting elsewhere doesn't change the sights.
const leidenCircuit = [
  "L023", // De Waag
  "L002", // Vismarkt
  "L001", // De Burcht
  "L019", // Hooglandse Kerk
  "L003", // Koornbrug
  "L031", // Young Rembrandt Studio
  "L006", // Pieterskerk
  "L010", // Hortus botanicus
  "L039", // Rapenburg
  "L016", // Molen De Put
  "L017", // Morspoort
  "L015", // Molen De Valk
  "L024", // Museum De Lakenhal
];
export const pace = 70;
const storyTime = 4;
export const fishStopOpen = (id: string, time: Date) => id !== "S051" && tastingOpen(id, time);
export type VisitOffer = { id: string; extra: number; index: number; arrival: Date; additionalMinutes: number };
// The Waag, castle and covered bridge anchor the short city-centre walk.
const shortWalkPicks = new Set(["L023", "L001", "L003"]);
const familyPicks = new Set([
  "L001",
  "L002",
  "L003",
  "L010",
  "L015",
  "L016",
  "L017",
  "L018",
  "L019",
  "L022",
  "L023",
  "L029",
  "L031",
  "L035",
  "L036",
  "L041",
]);
type Options = {
  start: string | GeoPoint;
  minutes: number;
  loop: boolean;
  fish: boolean;
  cheese?: boolean;
  family?: boolean;
  excluded?: string[];
  preferred?: string[];
  now: Date;
  favourites?: string[];
};

// Use only reviewed places. Taste stops never influence the selection of historical sites.
export function planWalk(
  graph: WalkingNetwork,
  {
    start,
    minutes,
    loop,
    fish,
    cheese = false,
    family = false,
    now,
    favourites = [],
    excluded = [],
    preferred = [],
  }: Options,
) {
  const originPlace = typeof start === "string" ? getRoutePlaceById(start) : undefined;
  const origin = typeof start === "string" ? originPlace?.coords : start;
  const blocked = new Set(excluded);
  const manual = originPlace && !blocked.has(originPlace.id) ? originPlace : undefined;
  const speed = family ? 55 : pace;
  const stopTime = family ? 5 : storyTime;
  if (!origin) return null;
  const originNode = graph.snap(origin);
  if (originNode < 0) return null;
  const candidates = locations
    .filter((p) => !blocked.has(p.id))
    .flatMap((p) => (p.coords ? [{ ...p, coords: p.coords, node: graph.snap(p.coords) }] : []))
    .filter((p) => p.node >= 0);
  if (!candidates.length) return null;
  const d = (a: number, b: number) => graph.distance(a, b);
  const circuit = leidenCircuit.flatMap((id) => candidates.filter((place) => place.id === id));
  const nearestToOrigin = (places: typeof candidates) =>
    places.reduce((a, b) => (d(originNode, a.node) <= d(originNode, b.node) ? a : b));
  // Honour a GPS fix at a landmark. Between sights, join the circuit directly.
  const nearby = manual ? null : nearestToOrigin(candidates);
  const entry = !manual && circuit.length ? nearestToOrigin(circuit) : null;
  // At shared entrances (e.g. Rapenburg / Bibliotheca Thysiana) prefer the
  // circuit story over the order in which the stories appear in the data.
  const closest =
    nearby &&
    entry &&
    (d(entry.node, nearby.node) < 15 || (circuit.length >= 2 && !minutes && d(originNode, nearby.node) > 75))
      ? entry
      : nearby;
  const first = manual
    ? { id: manual.id, node: originNode, coords: origin, categories: manual.categories }
    : closest!;
  const approach = d(originNode, first.node);
  if (!Number.isFinite(approach)) return null;

  // Content-based recommendations from local favourites. Scores are calculated on the device.
  const profile = new Map<string, number>();
  for (const p of candidates.filter((p) => favourites.includes(p.id) || preferred.includes(p.id))) {
    for (const tag of p.categories) profile.set(tag, 1 + (profile.get(tag) ?? 0));
  }
  const norm = Math.hypot(...profile.values());
  const stops = [first];
  const order = [0];
  const between = (a: number, b: number) => d(stops[a].node, stops[b].node);
  const length = () =>
    order.reduce((sum, k, i) => sum + (i ? between(order[i - 1], k) : 0), 0) +
    (loop ? between(order[order.length - 1], 0) : 0);
  const storyCount = () => stops.length - Number(!!manual && !manual.hasStory);
  const requested = new Set([...preferred, ...favourites]);
  const revisit = circuit.filter((place) => place.id !== first.id).length < 2;
  const budget = minutes || (revisit ? 90 : Infinity);
  const limit = minutes ? Math.min(14, Math.ceil(minutes / 6)) : revisit ? 6 : 14;
  // A café or market can be the meeting point at a landmark. Only filter
  // near-duplicates when two stories would be told at the same entrance.
  const distinct = (place: (typeof candidates)[number]) =>
    stops.every((s) =>
      s === first && manual?.hasStory === false
        ? true
        : s.id !== place.id && haversineMeters(s.coords, place.coords) >= 50 && d(s.node, place.node) >= 55,
    );

  // Keep the entire walk whenever it fits. On a shorter visit, select a subset
  // with the same landmarks and allow a nearby alternative for distant starts.
  if (!revisit && (!minutes || (!requested.size && minutes >= circuit.length * stopTime))) {
    const index = circuit.findIndex((place) => place.id === first.id);
    const ordered = index < 0 ? circuit : [...circuit.slice(index + 1), ...circuit.slice(0, index)];
    for (const place of ordered) {
      if (distinct(place)) {
        order.push(stops.push(place) - 1);
      }
    }
    improve(order, between, loop);
    if (approach + length() > (budget - storyCount() * stopTime) * speed) {
      stops.length = 1;
      order.length = 1;
    }
  }

  while (storyCount() < limit) {
    const available = (budget - (storyCount() + 1) * stopTime) * speed - approach - length();
    if (available < 0 && stops.length >= 2) break;
    let best: { place: (typeof candidates)[number]; at: number; score: number } | undefined;
    for (const place of candidates) {
      const onCircuit = leidenCircuit.includes(place.id);
      if (!revisit && !onCircuit && !requested.has(place.id) && (!minutes || stops.length > 1)) continue;
      if (!distinct(place)) continue;
      const distances = order.map((i) => d(stops[i].node, place.node));
      const nearest = Math.min(...distances);
      if (!Number.isFinite(nearest)) continue;
      let extra = Infinity,
        at = -1;
      for (let j = 1; j <= order.length; j++) {
        const next = j < order.length ? j : loop ? 0 : -1;
        const cost = distances[j - 1] + (next === -1 ? 0 : distances[next] - between(order[j - 1], order[next]));
        if (cost < extra) {
          extra = cost;
          at = j;
        }
      }
      if (extra > available && stops.length > 1) continue;
      const diverse = place.categories.some((tag) => !stops.some((s) => s.categories.includes(tag)));
      const similarity = norm
        ? place.categories.reduce((sum, tag) => sum + (profile.get(tag) ?? 0), 0) /
          (norm * Math.sqrt(place.categories.length))
        : 0;
      const score =
        extra > available
          ? -10000 - extra
          : (preferred.includes(place.id) ? 1100 : 0) +
            (family && familyPicks.has(place.id) ? 440 : 0) +
            (favourites.includes(place.id) ? 600 : 0) +
            similarity * 260 +
            (onCircuit ? 500 : 0) +
            (minutes && shortWalkPicks.has(place.id) ? 220 : 0) +
            (diverse ? 80 : 0) +
            Math.min(nearest, 200) * 0.72 -
            extra * 0.52;
      if (!best || best.score < score) best = { place, at, score };
    }
    if (!best) break;
    order.splice(best.at, 0, stops.push(best.place) - 1);
    improve(order, between, loop);
  }
  const base = order.map((i) => ({
    ...stops[i],
    pause: stops[i].id === manual?.id && !manual.hasStory ? 0 : stopTime,
  }));
  const metersBase = approach + length();
  const baseDuration = Math.ceil(metersBase / speed + storyCount() * stopTime);
  // Try the stall first, including its whole visit. A later tasting can change both arrival times.
  const have = (kind: TastingKind) => tastingStops.some((t) => t.kind === kind && t.id === first.id);
  const options = tastingStops.filter((t) => !have(t.kind));
  type Itinerary = { ids: string[]; meters: number; duration: number; fish?: VisitOffer; cheese?: VisitOffer };
  const plain: Itinerary = { ids: base.map((s) => s.id), meters: metersBase, duration: baseDuration };
  function insert(stalls: TastingStop[]): Itinerary | undefined {
    if (!stalls.length) return plain;
    const stopsForBreak = stalls.map((t) => ({ ...t, node: graph.snap(t.coords) }));
    let best: Itinerary | undefined;
    const check = (indices: number[]) => {
      const list: { id: string; node: number; pause: number; kind?: TastingKind }[] = [...base];
      for (const [i, t] of stopsForBreak.entries())
        list.splice(indices[i], 0, { id: t.id, node: t.node, pause: t.minutes, kind: t.kind });
      let meters = approach,
        pause = 0;
      const item: Itinerary = { ids: list.map((p) => p.id), meters: 0, duration: 0 };
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        if (i) meters += d(list[i - 1].node, p.node);
        if (!Number.isFinite(meters)) return;
        if (p.kind) {
          const arrival = new Date(now.getTime() + (meters / speed + pause) * 60000);
          if (!tastingOpen(p.id, arrival, p.pause)) return;
          item[p.kind] = { id: p.id, index: i, extra: 0, arrival, additionalMinutes: p.pause };
        }
        pause += p.pause;
      }
      if (loop) meters += d(list[list.length - 1].node, list[0].node);
      if (meters - metersBase > 1800 || (best && meters >= best.meters - 1)) return;
      item.meters = meters;
      item.duration = Math.ceil(meters / speed + pause);
      best = item;
    };
    for (let i = 1; i <= base.length; i++) {
      if (stalls.length === 1) check([i]);
      else for (let j = 1; j <= base.length + 1; j++) check([i, j]);
    }
    return best;
  }
  const shop = options.find((t) => t.kind === "cheese");
  const dairy = shop ? insert([shop]) : undefined;
  let seafood: Itinerary | undefined;
  let pair: Itinerary | undefined;
  for (const t of options.filter((t) => t.kind === "fish")) {
    seafood = insert([t]);
    if (seafood) {
      if (shop && dairy && (cheese || fish)) pair = insert([t, shop]);
      break;
    }
  }
  const selected =
    (fish && cheese ? pair : undefined) ?? (fish ? seafood : undefined) ?? (cheese ? dairy : undefined) ?? plain;
  function offerFor(kind: TastingKind, option: Itinerary | undefined, other: Itinerary | undefined) {
    const source = other ? pair : option;
    const offer = source?.[kind];
    if (!offer || !source) return undefined;
    const prev = other ?? plain;
    const extra = Math.max(0, source.meters - prev.meters);
    return { ...offer, extra, additionalMinutes: Math.max(10, source.duration - prev.duration) };
  }
  const offer = offerFor("fish", seafood, selected.cheese ? dairy : undefined);
  const cheeseOffer = offerFor("cheese", dairy, selected.fish ? seafood : undefined);
  return {
    ids: selected.ids,
    fish: selected.fish,
    cheese: selected.cheese,
    approach,
    meters: selected.meters,
    duration: selected.duration,
    baseDuration,
    offer,
    cheeseOffer,
    stories: storyCount(),
    extraMinutes: offer?.additionalMinutes ?? 0,
    originSkipped: !!originPlace && !manual,
  };
}
