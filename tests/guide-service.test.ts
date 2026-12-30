import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { guideProgress } from "../src/lib/guide-progress";
import { mergeRoutes, syncRoutes } from "../src/lib/route-sync";
import { validCredentials, sameOrigin } from "../src/lib/private-response";
import { parseByteRange, resolveMedia, streamMedia } from "../src/lib/media-delivery";
import { publishedVideos } from "../src/data/published-videos";
import { filmLengths } from "../src/data/film-selection";
import { directions, nearbyCandidate } from "../src/lib/guide-navigation";
import {
  addRouteStar, getSavedRouteById, getSavedRoutes, importLegacyRoutes, markArrived, saveRoute,
  setRouteAccount, updateRouteOrder, type SavedRoute,
} from "../src/lib/saved-routes";

vi.mock("server-only", () => ({}));

const walk: SavedRoute = {
  id: "d3de94db-ad76-4140-ae48-c78f538ef7ab", name: "Leiden", createdAt: "2026-10-19T10:00:00Z",
  locationIds: ["L001", "L002"], arrivedLocationIds: ["L001"],
};
const snapshot = { owner: "one", revision: 1, routes: [walk] };
afterEach(() => { vi.unstubAllGlobals(); });

describe("guide access and private playback", () => {
  it("only accepts bounded JSON credentials and never accepts a client-specified entitlement", () => {
    const credentials = { email: " person@example.test ", password: "example-secret", name: "Visitor", hasPaid: true };
    expect(validCredentials(credentials, "register")).toEqual({
      email: "person@example.test", password: credentials.password, name: "Visitor",
    });
    expect(validCredentials({ ...credentials, email: {} }, "login")).toBeNull();
    expect(validCredentials({ ...credentials, name: " ".repeat(120) }, "register")).toBeNull();
    expect(validCredentials({ ...credentials, password: "short" }, "register")).toBeNull();
    expect(sameOrigin(new Request("https://a.test/", { headers: { origin: "https://b.test" } }))).toBe(false);
  });

  it("never serves unpublished media, provider paths or a public copy of the full guide", () => {
    expect(existsSync("public/audio/de-burcht-en.mp3")).toBe(false);
    expect(resolveMedia("L999", "audio-en.mp3")).toBeNull();
    expect(resolveMedia("L001", "draft.mp4")).toBeNull();
    expect(resolveMedia("L001", "fr.vtt")).toBeNull();
    expect(resolveMedia("L001", "../audio-en.mp3")).toBeNull();
    expect(readFileSync("public/sw.js", "utf8")).toContain('url.pathname.startsWith("/api/")');
  });

  it("gates the complete set of playback assets behind the build's release switch", () => {
    const released = process.env.NEXT_PUBLIC_LEIDEN_FILMS === "1";
    expect(Object.keys(publishedVideos)).toEqual(released ? Object.keys(filmLengths) : []);
    for (const id of Object.keys(filmLengths)) {
      for (const name of ["video.mp4", "audio-en.mp3", "poster.webp", "nl.vtt", "en.vtt", "de.vtt"]) {
        const picture = ["WELCOME", "L001", "L009", "L015", "L019", "L024", "L031", "L036"].includes(id);
        const speech = ["WELCOME", "L009", "L015"].includes(id);
        const version = name === "video.mp4" ? (picture ? "v4" : id === "L023" ? "v2" : "v3")
          : name === "poster.webp" ? "v2" : speech || (id === "L022" && name === "de.vtt") ? "v4" : "v2";
        expect(resolveMedia(id, name)?.key).toBe(released ? `leiden-${version}-${id}-${name}` : undefined);
      }
    }
  });

  it("supports audio seek, bounded suffixes and rejects multi-range or empty requests", () => {
    expect(parseByteRange("bytes=5-", 9)).toEqual({ offset: 5, length: 4 });
    expect(parseByteRange("bytes=-2", 9)).toEqual({ offset: 7, length: 2 });
    expect(parseByteRange("bytes=3-20", 9)).toEqual({ offset: 3, length: 6 });
    expect(parseByteRange("bytes=0-1,4-5", 9)).toBeNull();
    expect(parseByteRange("bytes=-0", 9)).toBeNull();
    expect(parseByteRange("bytes=5-3", 9)).toBeNull();
    expect(parseByteRange("bytes=0-", 0)).toBeNull();
  });

  it("streams only the requested bytes with private headers", async () => {
    const metadata = { etag: "version", size: 12 };
    const bucket = {
      head: vi.fn().mockResolvedValue(metadata),
      get: vi.fn().mockResolvedValue({ ...metadata, body: new Response("abc").body }),
    };
    const media = { key: "leiden/L001/video.mp4", mime: "video/mp4" };
    const res = await streamMedia(new Request("https://a.test", { headers: { range: "bytes=4-6" } }), bucket, media);
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe("bytes 4-6/12");
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(await res.text()).toBe("abc");
    expect(bucket.get).toHaveBeenCalledWith(media.key, {
      range: { offset: 4, length: 3 }, onlyIf: { etagMatches: "version" },
    });
  });
});

describe("arrival and saved routes", () => {
  it("suggests a single nearby place only for a sufficiently accurate fix", () => {
    const near = { id: "A", coords: { lat: 52.15, lng: 4.49 }, name: "A" };
    const adjacent = { id: "B", coords: { lat: 52.1501, lng: 4.49 } };
    expect(nearbyCandidate([adjacent, near], { ...near.coords, accuracy: 10 })).toBe(near);
    expect(nearbyCandidate([near], { ...near.coords, accuracy: 120 })).toBeNull();
    expect(nearbyCandidate([near], { lat: 52.2, lng: 4.5, accuracy: 10 })).toBeNull();
    expect(nearbyCandidate([near], null)).toBeNull();
    expect(directions(near, true)).toContain("travelmode=bicycling");
    expect(directions(near)).toContain("travelmode=walking");
  });

  it("validates saved routes without accepting positions or visits to unrelated stops", () => {
    expect(guideProgress.safeParse(snapshot).success).toBe(true);
    for (const extra of [{ coords: { lat: 0, lng: 0 } }, { locationIds: ["X"] },
      { arrivedLocationIds: ["L003"] }, { locationIds: ["L001", "L001"] }]) {
      expect(guideProgress.safeParse({ ...snapshot, routes: [{ ...walk, ...extra }] }).success).toBe(false);
    }
  });

  it("accepts family mode and unique stars on route stops without requiring a confirmed visit", () => {
    const parse = (extra: object) => guideProgress.safeParse({ ...snapshot, routes: [{ ...walk, ...extra }] });
    expect(parse({ family: true, stars: ["L002"] }).success).toBe(true);
    expect(parse({ family: false, stars: [] }).success).toBe(true);
    expect(parse({ family: true }).success).toBe(true);
    for (const extra of [
      { family: "true" }, { stars: 2 }, { stars: ["L002", "L002"] }, { stars: ["L003"] },
      { stars: ["L999"] }, { stars: [{ placeId: "L001" }] }, { family: true, childName: "Example" },
    ]) expect(parse(extra).success).toBe(false);
  });

  it("preserves stars when saving an active walk, awarding, reordering and switching accounts", () => {
    const data = new Map<string, string>();
    const write = vi.fn((key: string, value: string) => data.set(key, value));
    vi.stubGlobal("localStorage", { getItem: (key: string) => data.get(key), setItem: write });
    vi.stubGlobal("window", new EventTarget());
    setRouteAccount({ owner: "family", sync: false });
    try {
      const saved = saveRoute("Walk", ["L001", "L002"], { family: true, stars: ["L001", "L001", "L003"] });
      expect(saved.stars).toEqual(["L001"]);
      expect(addRouteStar(saved.id, "L001")).toBe(false);
      expect(addRouteStar(saved.id, "L003")).toBe(false);
      expect(addRouteStar("unknown", "L002")).toBe(false);
      expect(write).toHaveBeenCalledTimes(1);
      expect(addRouteStar(saved.id, "L002")).toBe(true);
      expect(addRouteStar(saved.id, "L002")).toBe(false);
      expect(write).toHaveBeenCalledTimes(2);
      updateRouteOrder(saved.id, ["L002", "L001"]);
      setRouteAccount({ owner: "other", sync: false });
      expect(addRouteStar(saved.id, "L001")).toBe(false);
      setRouteAccount({ owner: "family", sync: false });
      expect(getSavedRouteById(saved.id)).toMatchObject({
        family: true, stars: ["L001", "L002"], arrivedLocationIds: [], locationIds: ["L002", "L001"],
      });
    } finally { setRouteAccount(null); }
  });

  it("keeps family mode from the other device and combines concurrent stars exactly once", () => {
    const remote = { ...walk, family: true, stars: ["L001", "L002"] };
    const local = {
      ...walk, optimizedAt: "2026-10-19T13:00:00Z", locationIds: ["L003", "L002", "L001"],
      family: true, stars: ["L003", "L002"],
    };
    const [merged] = mergeRoutes([remote], { routes: [local], pending: [walk.id] });
    expect(merged.locationIds).toEqual(local.locationIds);
    expect(merged.stars).toEqual(["L003", "L002", "L001"]);
    expect(guideProgress.safeParse({ ...snapshot, routes: [merged] }).success).toBe(true);
    const oldDevice = { ...walk, optimizedAt: "2026-10-20T13:00:00Z" };
    const [again] = mergeRoutes([merged], { routes: [oldDevice], pending: [walk.id] });
    expect(again).toMatchObject({ family: true, stars: merged.stars });
    expect(mergeRoutes([again], { routes: [], pending: [walk.id] })).toEqual([]);
  });

  it("preserves concurrent visits, device additions, untouched routes and explicit deletes", () => {
    const other = { ...walk, id: "other" };
    const local = { ...walk, locationIds: [...walk.locationIds, "L003"], arrivedLocationIds: ["L002"] };
    const merged = mergeRoutes([walk, other], { routes: [local], pending: [walk.id] });
    expect(merged).toContainEqual(other);
    expect(merged[0].arrivedLocationIds.sort()).toEqual(["L001", "L002"]);
    expect(merged[0].locationIds).toEqual(["L001", "L002", "L003"]);
    expect(mergeRoutes(merged, { routes: [], pending: [walk.id] })).toEqual([other]);
  });

  it("merges again after a revision conflict and never uploads to another account", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json(snapshot))
      .mockResolvedValueOnce(new Response(null, { status: 409 }))
      .mockResolvedValueOnce(Response.json({ ...snapshot, revision: 2 }))
      .mockResolvedValueOnce(Response.json({ revision: 3 }))
      .mockResolvedValueOnce(Response.json(snapshot));
    vi.stubGlobal("fetch", fetch);
    const local = { routes: [walk], pending: [walk.id] };
    expect(await syncRoutes("one", local)).toEqual([walk]);
    expect(JSON.parse(fetch.mock.calls[3][1].body).revision).toBe(2);
    expect(await syncRoutes("two", local)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(5);
  });

  it("isolates routes across sessions and can import old device data", () => {
    const data = new Map([["ylcg_saved_routes", JSON.stringify([walk])]]);
    vi.stubGlobal("localStorage", { getItem: (key: string) => data.get(key), setItem: (k: string, v: string) => data.set(k, v) });
    vi.stubGlobal("window", new EventTarget());
    setRouteAccount({ owner: "one", sync: false });
    expect(getSavedRoutes()).toEqual([]);
    importLegacyRoutes();
    expect(getSavedRoutes()).toEqual([walk]);
    const route = saveRoute("New", ["L001", "L002"]);
    markArrived(route.id, "L002");
    markArrived(route.id, "L003");
    setRouteAccount({ owner: "two", sync: false });
    expect(getSavedRoutes()).toEqual([]);
    setRouteAccount({ owner: "one", sync: false });
    expect(getSavedRoutes()[0].arrivedLocationIds).toEqual(["L002"]);
    setRouteAccount(null);
    expect(getSavedRoutes()).toEqual([]);
  });
});
