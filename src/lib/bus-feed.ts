import { PbfReader } from "pbf";
import type { LiveFeed } from "./live-departure";

// GTFS-RT FeedMessage, FeedEntity and TripUpdate. The OVapi feed entity key
// is service-day:operator:internal-line:journey-number. Public line numbers
// like 1 are reused in other cities and cannot identify the trip.
const leiden = new Set([
  "z020", "z022", "z023", "z030", "z031", "z038", "z050", "z054", "z056",
  "z091", "z092", "z093", "z094", "z095", "z099", "z169", "z182", "z183",
  "z187", "z250", "z365", "z366", "z400", "z401", "z410",
]);

function readUpdate(reader: PbfReader): LiveFeed["trips"][string] | undefined {
  let relation = 0;
  const events: [number, number, number][] = [];
  for (let tag; (tag = reader.nextField());) {
    if (tag === 1) {
      reader.readMessage((field, _, value) => {
        if (field === 4) relation = value.readVarint();
      }, null);
    }
    if (tag !== 2) continue;
    let sequence = 0, status = 0, delay = NaN, expected = NaN;
    reader.readMessage((field, _, stop) => {
      if (field === 1) sequence = stop.readVarint();
      if (field === 5) status = stop.readVarint();
      if (field === 3) stop.readMessage((sub, _, event) => {
        if (sub === 1) delay = event.readVarint(true);
        if (sub === 2) expected = event.readVarint();
      }, null);
    }, null);
    if (status === 1) events.push([sequence, -1, -1]);
    if (status === 0 && Number.isFinite(expected) && Number.isFinite(delay)) {
      events.push([sequence, expected - delay, expected]);
    }
  }
  if (relation === 3) return "cancelled";
  if (relation === 0 && events.length) return events;
}

export function extractDepartures(bytes: ArrayBuffer): LiveFeed {
  const feed: LiveFeed = { timestamp: 0, trips: {} };
  const reader = new PbfReader(bytes);
  let date = "";
  for (let tag; (tag = reader.nextField());) {
    if (tag === 1) reader.readMessage((field, _, header) => {
      if (field === 3) {
        feed.timestamp = header.readVarint();
        // The local planner covers 04:00–23:59 in Amsterdam only. In this
        // window the calendar date always equals the date in UTC.
        date = new Date(feed.timestamp * 1000).toISOString().slice(0, 10);
      }
    }, null);
    if (tag !== 2) continue;
    const end = reader.readVarint() + reader.pos;
    if (end > reader.length) throw new Error("truncated_feed");
    // Skip unrelated entities by length before decoding their trip or stops.
    // An unexpected provider format intentionally yields no forecasts.
    if (reader.nextField(end) === 1) {
      const length = reader.readVarint();
      // Check the 'z' in YYYY-MM-DD:QBUZZ:z... and date before allocating.
      if (length >= 23 && length <= 32 && reader.buf[reader.pos + 17] === 122 &&
          reader.buf[reader.pos + 9] === date.charCodeAt(9)) {
        const id = String.fromCharCode(...reader.buf.subarray(reader.pos, reader.pos + length));
        if (id.startsWith(date + ":QBUZZ:") && /^z\d{3}:\d+$/.test(id.slice(17)) && leiden.has(id.slice(17, 21))) {
          reader.pos += length;
          for (let field; (field = reader.nextField(end));) {
            if (field === 2 && reader.readBoolean()) break;
            if (field !== 3) continue;
            const result = readUpdate(new PbfReader(reader.readBytes()));
            if (result) feed.trips[id] = result;
          }
        }
      }
    }
    reader.pos = end;
  }
  return feed;
}

const source = "https://gtfs.ovapi.nl/nl/tripUpdates.pb";
const headers = { "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff" };
let recent: { expires: number; feed: LiveFeed | null } | undefined;

async function load(): Promise<LiveFeed | null> {
  if (recent && recent.expires > Date.now()) return recent.feed;
  let feed: LiveFeed | null = null;
  try {
    const response = await fetch(source, {
      // Earlier workerd compatibility dates reject redirect: "error".
      // Do not follow redirects or accept their response bodies.
      redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(6000),
      headers: {
        "User-Agent": "CityWalkStories.com/1 (https://citywalkstories.com/nl/contact)",
        "Accept-Encoding": "gzip",
        "If-Modified-Since": new Date(Math.max(Date.now() - 150_000, (recent?.feed?.timestamp ?? 0) * 1000)).toUTCString(),
      },
    });
    if (response.status === 304 && recent?.feed && Date.now() - recent.feed.timestamp * 1000 <= 150_000) {
      feed = recent.feed;
    }
    if (response.status === 200) {
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength <= 16_000_000) {
        const result = extractDepartures(bytes);
        const age = Date.now() - result.timestamp * 1000;
        if (age >= -30_000 && age <= 150_000) feed = result;
      }
    }
  } catch { /* The forecast is optional. Do not retry in a loop. */ }
  recent = { expires: Date.now() + 60_000, feed };
  return feed;
}

export async function busDepartures(request: Request, edgeCache?: Cache) {
  if (request.method !== "GET") return new Response(null, { status: 405, headers: { ...headers, Allow: "GET" } });
  if (new URL(request.url).search) return new Response(null, { status: 400, headers });
  // Use one shared cache key, without client cookies, route IDs or GPS coordinates.
  const key = new Request(request.url + "?v=2");
  const cached = await edgeCache?.match(key).catch(() => undefined);
  // Cloudflare may rewrite a cached public response to a four-hour browser
  // lifetime. Only the internal edge copy is cacheable, even on a cache hit.
  const clientHeaders = { ...headers, "Content-Type": "application/json", "Cache-Control": "private, no-store" };
  if (cached) return new Response(cached.body, { headers: clientHeaders });
  const result = await load();
  const payload = JSON.stringify(result);
  if (edgeCache) await edgeCache.put(key, new Response(payload, {
    headers: { ...clientHeaders, "Cache-Control": "public, max-age=60, s-maxage=60" },
  })).catch(() => undefined);
  return new Response(payload, { headers: clientHeaders });
}
