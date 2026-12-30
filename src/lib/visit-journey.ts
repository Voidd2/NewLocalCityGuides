import { haversineMeters, type GeoPoint } from "./route-engine";
import { burchtGate } from "./guide-navigation";
import type { WalkingNetwork } from "./walking-network";
import { liveDeparture, type Departure, type LiveFeed } from "./live-departure";
import type { Locale } from "../i18n/config";

// Coordinates point to visitor entrances. See docs/research/leiden-stops.md.
// The observatory is accessed through the Hortus, the cruise from the bridge.
export type Entrance = { name: string; address: string; coords: GeoPoint };
function at(name: string, address: string, lat: number, lng: number): Entrance {
  return { name, address, coords: { lat, lng } };
}
export const entrances: Record<string, Entrance> = {
  L001: { name: "De Burcht", address: "Burgsteeg", coords: burchtGate },
  L005: at("Gravensteen", "Pieterskerkhof 6", 52.157887, 4.486951),
  L006: at("Pieterskerk", "Kloksteeg 16", 52.157409, 4.488103),
  L010: at("Hortus botanicus", "Rapenburg 73", 52.157021, 4.48562),
  L013: at("Museum Het Leids Wevershuis", "Middelstegracht 143", 52.159938, 4.498304),
  L015: at("Molenmuseum De Valk", "Molenwerf 1", 52.164557, 4.486334),
  L023: at("De Waag", "Aalmarkt 21", 52.159331, 4.490497),
  L024: at("Museum De Lakenhal", "Oude Singel 32", 52.162957, 4.487485),
  L025: at("Rijksmuseum van Oudheden", "Rapenburg 28", 52.158545, 4.485518),
  L026: at("Rijksmuseum Boerhaave", "Lange Sint Agnietenstraat 10", 52.161342, 4.489178),
  L027: at("Wereldmuseum Leiden", "Steenstraat 1", 52.163568, 4.484061),
  L028: at("Japanmuseum SieboldHuis", "Rapenburg 19", 52.159641, 4.484616),
  L029: at("Naturalis", "Darwinweg 2", 52.164899, 4.473367),
  L030: at("Pilgrim Museum", "Museumcafé Pieter · Kloksteeg 16", 52.157409, 4.488103),
  L031: at("Young Rembrandt Studio", "Langebrug 89", 52.157614, 4.489747),
  L032: at("Oude Sterrewacht via Hortus", "Rapenburg 73", 52.157021, 4.48562),
  L041: at("Bootjes en Broodjes", "Blauwpoortsbrug 1", 52.161855, 4.4853),
  kagerplassen: at("Rederij van Hulst · Kagerplassen", "Haven 14", 52.1614713, 4.5010438),
  L044: at("Utopa Weeshuis", "Hooglandse Kerkgracht 17A", 52.158864, 4.494198),
  S012: at("CORPUS", "Willem Einthovenstraat 1, Oegstgeest", 52.170549, 4.453579),
  station: at("Leiden Centraal", "Stationsplein", 52.164701, 4.481591),
};

// Use only fixed, public entrances. The NS planner chooses the current time
// when opened, even if the visitor kept this dialog open for several hours.
export function nsJourneyUrl(destination: string, origin: string, locale: Locale): string {
  const params = new URLSearchParams();
  function add(key: "vertrek" | "aankomst", id: string) {
    const place = entrances[id];
    if (id === "station") {
      params.set(key, place.name);
      params.set(key + "type", "treinstation");
    } else {
      params.set(key, [place.coords.lat, place.coords.lng].join(","));
      params.set(key + "type", "adres");
      params.set(key + "label", place.name + (id === "S012" ? ", Oegstgeest" : ", Leiden"));
    }
  }
  if (!Object.hasOwn(entrances, destination)) throw new Error("Unknown NS destination");
  if (Object.hasOwn(entrances, origin) && !sameEntrance(origin, destination)) add("vertrek", origin);
  add("aankomst", destination);
  params.set("type", "vertrek");
  params.set("firstMileModality", "PUBLIC_TRANSPORT");
  params.set("lastMileModality", "PUBLIC_TRANSPORT");
  const path = locale === "nl" ? "reisplanner" : "en/journeyplanner";
  return `https://www.ns.nl/${path}/#/?${params.toString().replaceAll("+", "%20")}`;
}

export function sameEntrance(a: string, b: string) {
  const from = entrances[a].coords;
  const to = entrances[b].coords;
  return from.lat === to.lat && from.lng === to.lng;
}

export function nsStartingPoints(destination: string, point?: GeoPoint) {
  const choices = ["station", "L001", "L023", "L024"];
  // Suggest a nearby landmark by name. Do not select it automatically or
  // include the user's position in any external link.
  if (point) {
    const [nearby] = Object.keys(entrances)
      .filter(id => !sameEntrance(id, destination))
      .map(id => ({ id, distance: haversineMeters(point, entrances[id].coords) }))
      .sort((a, b) => a.distance - b.distance);
    if (nearby?.distance < 80) choices.unshift(nearby.id);
  }
  return [...new Set(choices)].filter(id => !sameEntrance(id, destination)).slice(0, 3);
}

// Never add a GPS fix to a URL. The optional origin is either a selected
// landmark or the public alighting stop for the final walk to the entrance.
export function journeyUrl(to: GeoPoint, provider: "google" | "apple", mode: "transit" | "walking", origin?: string | BusTrip["exit"]) {
  const google = provider === "google";
  const url = new URL(google ? "https://www.google.com/maps/dir/" : "https://maps.apple.com/directions");
  if (google) url.searchParams.set("api", "1");
  const from = typeof origin === "string" ? (Object.hasOwn(entrances, origin) ? entrances[origin].coords : null) : origin?.coords;
  if (from) url.searchParams.set(google ? "origin" : "source", [from.lat, from.lng].join(","));
  url.searchParams.set("destination", [to.lat, to.lng].join(","));
  url.searchParams.set(google ? "travelmode" : "mode", mode);
  if (!google && mode === "transit") url.searchParams.set("transit-preferences", "bus");
  return url.href;
}

// Generated by scripts/build-leiden-bus.py. Each call contains arrival and
// departure offsets from the first scheduled stop, plus its displayed direction.
type Call = [stop: number, arrival: number, departure: number, boardDirection: string, sequence: number];
type Run = [start: number, journey: number, calendar: number];
export type Timetable = {
  start: string;
  until: string;
  days: string[];
  stops: [name: string, lat: number, lng: number][];
  routes: [line: string, code: string, stops: Call[], runs: Run[]][];
};
type Stop = { name: string; coords: GeoPoint };
export type BusTrip = {
  lineCode: string;
  number: number;
  boardIndex: number;
  serviceDay: string;
  board: Stop;
  exit: Stop;
  line: string;
  direction: string;
  leaves: number;
  arrives: number;
  total: number;
  before: number;
  after: number;
  forecast?: Extract<Departure, { kind: "expected" }>;
};
export type VisitJourney = {
  walk: number;
  bus?: BusTrip;
  disruption?: "cancelled" | "skipped" | "timing";
  skippedSearch?: "overnight" | "shortWalk" | "noSchedule";
};

const clock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
export function timeLabel(minutes: number) {
  return [Math.floor(minutes / 60) % 24, minutes % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

export function visitJourney(
  from: GeoPoint, to: GeoPoint, graph: WalkingNetwork, schedules: Timetable[], now: Date, feed?: LiveFeed | null,
): VisitJourney | null {
  const origin = graph.snap(from);
  const target = graph.snap(to);
  if (origin < 0 || target < 0) return null;
  function distance(start: GeoPoint, a: number, end: GeoPoint, b: number) {
    if (a === b) return haversineMeters(start, end);
    return graph.distance(a, b) + haversineMeters(start, graph.point(a)) + haversineMeters(end, graph.point(b));
  }
  const meters = distance(from, origin, to, target);
  if (!Number.isFinite(meters)) return null;
  const walkMinutes = (m: number) => Math.max(1, Math.ceil(m / 75));
  const walk = walkMinutes(meters);
  const parts = Object.fromEntries(clock.formatToParts(now).map((part) => [part.type, part.value]));
  const day = [parts.year, parts.month, parts.day].join("-");
  const [h, m] = [Number(parts.hour), Number(parts.minute)];
  const current = h * 60 + m;
  const currentSeconds = current * 60 + now.getUTCSeconds();
  const frame = schedules.findLast((s) => day >= s.start);
  // Use only the published service day. Do not extrapolate older service,
  // overnight trips or days beyond the timetable's validity period.
  if (walk < 5) return { walk, skippedSearch: "shortWalk" };
  if (h < 4) return { walk, skippedSearch: "overnight" };
  if (!frame || day >= frame.until) return { walk, skippedSearch: "noSchedule" };
  const dayIndex = (Date.parse(day) - Date.parse(frame.start)) / 86400000;
  const stops = frame.stops.map(([name, lat, lng]) => {
    const coords = { lat, lng };
    const leg = (point: GeoPoint, start: number) => {
      if (haversineMeters(point, coords) > 950) return Infinity;
      const snap = graph.snap(coords);
      return snap < 0 ? Infinity : walkMinutes(distance(point, start, coords, snap));
    };
    return { name, coords, before: leg(from, origin), after: leg(to, target) };
  });
  let bus: BusTrip | undefined;
  let disruption: VisitJourney["disruption"];
  let disruptedTotal = Infinity;
  for (const [line, lineCode, calls, departures] of frame.routes) {
    for (let i = 0; i < calls.length - 1; i++) {
      const [stop, , departure, direction, boardIndex] = calls[i];
      const board = stops[stop];
      const before = board.before;
      if (!direction || before > 13 || before >= walk) continue;
      // Allow two full minutes to board. A delay is never a reason to recommend
      // a departure that the visitor would miss on the published timetable.
      const earliest = currentSeconds + (before + 2) * 60;
      for (const [run, number, calendar] of departures) {
        const leaves = run + departure;
        if (leaves > current + 45) break;
        if (leaves * 60 < earliest || frame.days[calendar][dayIndex] !== "1") continue;
        for (let j = i + 1; j < calls.length; j++) {
          const [end, arrival, , , exitIndex] = calls[j];
          const exit = stops[end];
          const after = exit.after;
          if (arrival <= departure || after > 13 || before + after >= walk) continue;
          const scheduled = run + arrival + after - current;
          if (scheduled > 60 || (bus && scheduled > bus.total)) continue;
          const trip = { lineCode, number, boardIndex, serviceDay: day, leaves };
          const status = feed && liveDeparture(feed, { ...trip, exitIndex }, now.getTime());
          const forecast = status?.kind === "expected" ? status : undefined;
          // Estimate arrival from the departure delay. Do not promise an earlier
          // arrival if the driver leaves early and waits at another stop.
          const delay = forecast?.delaySeconds ?? 0;
          const arrives = run + arrival + Math.max(0, Math.ceil(delay / 60));
          const total = arrives + after - current;
          if ((status && !forecast) || leaves * 60 + delay < earliest ||
              leaves * 60 + delay > currentSeconds + 45 * 60 || total > 60) {
            if (scheduled < disruptedTotal) {
              disruption = status && status.kind !== "expected" ? status.kind : "timing";
              disruptedTotal = scheduled;
            }
            continue;
          }
          if (bus && (total > bus.total || (total === bus.total && before + after >= bus.before + bus.after))) continue;
          bus = { ...trip, board, exit, line, direction, arrives, total, before, after, forecast };
        }
      }
    }
  }
  return { walk, bus, disruption: disruptedTotal < (bus?.total ?? Infinity) ? disruption : undefined };
}
