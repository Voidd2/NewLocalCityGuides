import type { BusTrip } from "./visit-journey";

// Each stop event contains its sequence and the scheduled and expected Unix timestamps.
export type LiveFeed = {
  timestamp: number;
  trips: Record<string, "cancelled" | [number, number, number][]>;
};
export type Departure =
  | { kind: "cancelled" | "skipped"; updated: string }
  | { kind: "expected"; expected: string; updated: string };
const amsterdam = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Amsterdam", hourCycle: "h23", hour: "2-digit", minute: "2-digit",
});

export function liveDeparture(
  feed: LiveFeed, trip: Pick<BusTrip, "lineCode" | "number" | "serviceDay" | "boardIndex" | "leaves">, now: number,
): Departure | null {
  const timestamp = feed?.timestamp * 1000;
  if (!Number.isFinite(timestamp) || now - timestamp > 150_000 || timestamp > now + 30_000) return null;
  const run = feed.trips?.[`${trip.serviceDay}:QBUZZ:${trip.lineCode}:${trip.number}`];
  const updated = amsterdam.format(timestamp);
  if (run === "cancelled") return { kind: "cancelled", updated };
  const event = run?.find(([index]) => index === trip.boardIndex);
  if (!event) return null;
  const [, planned, expected] = event;
  if (planned === -1 && expected === -1) return { kind: "skipped", updated };
  // The GTFS feed and downloaded NeTEx schedule can change independently.
  // Require both an exact departure match in Leiden and a current forecast.
  if (planned * 1000 < now - 60_000 || planned * 1000 > now + 46 * 60_000 || expected * 1000 < now) return null;
  const [hour, minute] = amsterdam.format(planned * 1000).split(":").map(Number);
  if (hour * 60 + minute !== trip.leaves % 1440) return null;
  return { kind: "expected", expected: amsterdam.format(expected * 1000), updated };
}
