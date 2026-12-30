import type { BusTrip } from "./visit-journey";

// Each stop event contains its sequence and the scheduled and expected Unix timestamps.
export type LiveFeed = {
  timestamp: number;
  trips: Record<string, "cancelled" | [number, number, number][]>;
};
export type Departure =
  | { kind: "cancelled" | "skipped"; updated: string }
  | { kind: "expected"; expected: string; updated: string; delaySeconds: number };
const amsterdam = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Amsterdam", hourCycle: "h23", hour: "2-digit", minute: "2-digit",
});

export function freshFeed(feed: LiveFeed | null | undefined, now: number) {
  if (!feed) return false;
  const timestamp = feed.timestamp * 1000;
  return Number.isFinite(timestamp) && now - timestamp <= 150_000 && timestamp <= now + 30_000;
}

// Keep route selection and the displayed times on the same snapshot. The
// callback returns false when no bus can be used, avoiding a network request.
export function watchDepartures(calculate: (feed: LiveFeed | null | undefined) => boolean) {
  let latest: LiveFeed | null | undefined;
  let request: AbortController | undefined;
  let active = true;
  let next = 0;
  async function refresh() {
    if (!active || document.hidden) return;
    if (latest && !freshFeed(latest, Date.now())) {
      latest = undefined;
      next = 0;
    }
    if (!calculate(latest) || request || Date.now() < next) return;
    request = new AbortController();
    next = Date.now() + 60_000;
    const timer = setTimeout(() => request?.abort(), 7500);
    try {
      // The shared feed never includes a user's route, stop or GPS coordinates.
      const response = await fetch("/api/bus-departures", { cache: "no-store", credentials: "omit", signal: request.signal });
      const feed = response.ok ? await response.json() : null;
      if (freshFeed(feed, Date.now())) latest = feed;
    } catch { /* Reuse the last valid update until it expires. */ }
    finally {
      clearTimeout(timer);
      request = undefined;
    }
    if (!freshFeed(latest, Date.now())) latest = null;
    if (active && !document.hidden) calculate(latest);
  }
  function resume() {
    next = 0;
    void refresh();
  }
  void refresh();
  const timer = setInterval(refresh, 30_000);
  document.addEventListener("visibilitychange", resume);
  window.addEventListener("online", resume);
  return () => {
    active = false;
    request?.abort();
    clearInterval(timer);
    document.removeEventListener("visibilitychange", resume);
    window.removeEventListener("online", resume);
  };
}

export function liveDeparture(
  feed: LiveFeed, trip: Pick<BusTrip, "lineCode" | "number" | "serviceDay" | "boardIndex" | "leaves"> & { exitIndex?: number }, now: number,
): Departure | null {
  if (!freshFeed(feed, now)) return null;
  const run = feed.trips?.[`${trip.serviceDay}:QBUZZ:${trip.lineCode}:${trip.number}`];
  if (run === "cancelled") return { kind: "cancelled", updated: amsterdam.format(feed.timestamp * 1000) };
  if (!Array.isArray(run)) return null;
  if (run.some(([index, planned, expected]) => (index === trip.boardIndex || index === trip.exitIndex) &&
      planned === -1 && expected === -1)) return { kind: "skipped", updated: amsterdam.format(feed.timestamp * 1000) };
  const event = run.find(([index]) => index === trip.boardIndex);
  if (!event) return null;
  const [, planned, expected] = event;
  // The GTFS feed and downloaded NeTEx schedule can change independently.
  // Require both an exact departure match in Leiden and a current forecast.
  if (!Number.isFinite(planned) || !Number.isFinite(expected) ||
      planned * 1000 < now - 60_000 || planned * 1000 > now + 46 * 60_000) return null;
  const [hour, minute] = amsterdam.format(planned * 1000).split(":").map(Number);
  if (hour * 60 + minute !== trip.leaves % 1440) return null;
  return {
    kind: "expected", expected: amsterdam.format(expected * 1000), updated: amsterdam.format(feed.timestamp * 1000),
    delaySeconds: expected - planned,
  };
}
