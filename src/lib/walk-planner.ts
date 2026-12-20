import { locations } from "../data/locations";
import { getLeidenTimeParts } from "../data/route-conditions";
import { schaapsvisLocations } from "../data/schaapsvis";
import { haversineMeters, type GeoPoint } from "./route-engine";
import { getRoutePlaceById } from "./route-places";
import { improve, type WalkingNetwork } from "./walking-network";

export const interests = {
  highlights: ["L001", "L003", "L006", "L010", "L015", "L016", "L017", "L018", "L019", "L023", "L024", "L039"],
  culture: [
    "L006",
    "L010",
    "L011",
    "L013",
    "L014",
    "L024",
    "L025",
    "L026",
    "L027",
    "L028",
    "L029",
    "L031",
    "L032",
    "L033",
    "L043",
  ],
  canals: [
    "L002",
    "L003",
    "L009",
    "L012",
    "L015",
    "L016",
    "L018",
    "L023",
    "L034",
    "L035",
    "L036",
    "L037",
    "L039",
    "L040",
    "L041",
    "L042",
  ],
};
export type Interest = keyof typeof interests;
export const pace = 70;
const storyTime = 4,
  tastingTime = 10;
const tastingStops = [schaapsvisLocations.wednesday, schaapsvisLocations.saturday, schaapsvisLocations.shop];

export function fishStopOpen(id: string, time: Date) {
  const { weekday, hour } = getLeidenTimeParts(time);
  const minutes = hour * 60 + time.getUTCMinutes();
  if (id === "S031" || id === "S032")
    return weekday === (id === "S031" ? "Wed" : "Sat") && minutes >= 510 && minutes < 1020;
  return id === "S030" && !["Sun", "Mon"].includes(weekday) && hour >= 9 && hour < (weekday === "Sat" ? 17 : 18);
}

type Options = {
  start: string | GeoPoint;
  minutes: number;
  loop: boolean;
  interest: Interest;
  fish: boolean;
  now: Date;
  favourites?: string[];
};

// Use only reviewed places. Taste stops never influence the selection of historical sites.
export function planWalk(
  graph: WalkingNetwork,
  { start, minutes, interest, loop, fish, now, favourites = [] }: Options,
) {
  const manual = typeof start === "string" ? getRoutePlaceById(start) : undefined;
  const origin = typeof start === "string" ? manual?.coords : start;
  if (!origin) return null;
  const originNode = graph.snap(origin);
  if (originNode < 0) return null;
  const candidates = locations
    .flatMap((p) => (p.coords ? [{ ...p, coords: p.coords, node: graph.snap(p.coords) }] : []))
    .filter((p) => p.node >= 0);
  const d = (a: number, b: number) => graph.distance(a, b);
  const closest = manual
    ? null
    : candidates.reduce((a, b) => (d(originNode, a.node) <= d(originNode, b.node) ? a : b));
  const first = manual
    ? { id: manual.id, node: originNode, coords: origin, categories: manual.categories }
    : closest!;
  const approach = d(originNode, first.node);
  if (!Number.isFinite(approach)) return null;

  // Content-based recommendations from local favourites. No profile leaves the device.
  const profile = new Map<string, number>();
  for (const p of candidates.filter((p) => favourites.includes(p.id))) {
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
  while (storyCount() < Math.min(14, Math.ceil(minutes / 6))) {
    const available = (minutes - (storyCount() + 1) * storyTime) * pace - approach - length();
    if (available < 0 && stops.length >= 2) break;
    let best: { place: (typeof candidates)[number]; at: number; score: number } | undefined;
    for (const place of candidates) {
      if (stops.some((s) => s.id === place.id || haversineMeters(s.coords, place.coords) < 50)) continue;
      const distances = order.map((i) => d(stops[i].node, place.node));
      const nearest = Math.min(...distances);
      if (!Number.isFinite(nearest) || nearest < 55) continue;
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
          : (favourites.includes(place.id) ? 600 : 0) +
            similarity * 260 +
            (interests[interest].includes(place.id) ? 315 : 0) +
            (diverse ? 80 : 0) +
            Math.min(nearest, 200) * 0.72 -
            extra * 0.52;
      if (!best || best.score < score) best = { place, at, score };
    }
    if (!best) break;
    order.splice(best.at, 0, stops.push(best.place) - 1);
    improve(order, between, loop);
  }
  if (order.length < 2) return null;
  const ids = order.map((i) => stops[i].id);
  const points = order.map((i) => stops[i].coords);
  if (loop) points.push(points[0]);
  const path = graph.path(points);
  if (!path) return null;
  let offer: { id: string; extra: number; index: number; arrival: Date } | undefined;
  const startTime = now.getTime();
  for (const spot of tastingStops) {
    if (ids.includes(spot.id) || tastingStops.some((s) => s.id === first.id)) continue;
    const target = graph.snap(spot.coords);
    let elapsed = approach / pace;
    for (let i = 0; i < order.length; i++) {
      if (i) elapsed += path.legs[i - 1] / pace;
      if (!manual || i || manual.hasStory) elapsed += storyTime;
      const detour = d(stops[order[i]].node, target);
      const extra = Math.max(
        0,
        detour +
          (path.legs[i] === undefined ? 0 : d(stops[order[(i + 1) % order.length]].node, target) - path.legs[i]),
      );
      if (extra > 1800 || (offer && extra >= offer.extra + 1)) continue;
      const arrival = new Date(startTime + (elapsed + detour / pace) * 60000);
      if (
        !fishStopOpen(spot.id, arrival) ||
        !fishStopOpen(spot.id, new Date(arrival.getTime() + tastingTime * 60000))
      )
        continue;
      if (!offer || extra < offer.extra - 1) offer = { id: spot.id, extra, index: i + 1, arrival };
    }
    if (offer && spot.id !== "S030") break;
  }
  const include = offer && fish;
  if (offer && include) ids.splice(offer.index, 0, offer.id);
  const meters = path.meters + approach + (offer && include ? offer.extra : 0);
  const duration = Math.ceil(meters / pace + storyCount() * storyTime + (include ? tastingTime : 0));
  return {
    ids,
    approach,
    meters,
    duration,
    offer,
    stories: storyCount(),
    extraMinutes: offer ? Math.ceil(offer.extra / pace + tastingTime) : 0,
  };
}
