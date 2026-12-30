import { describe, expect, it, vi } from "vitest";
import { locationMediaManifest } from "../src/data/media-manifest";
import { filmLengths, selectedFilmIds } from "../src/data/film-selection";
import { leidenCircuit } from "../src/lib/walk-planner";
import { locations } from "../src/data/locations";
import { publishedVideos } from "../src/data/published-videos";
import { isLocationVideoPlanned, isLocationVideoPublished } from "../src/data/video-status";
import { existsSync, readFileSync } from "node:fs";

vi.mock("server-only", () => ({}));

describe("media manifest", () => {
  it("uses the same release switch for the native Worker and the production Next build", () => {
    const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
    const enabled = readFileSync(".env.production", "utf8").match(/^NEXT_PUBLIC_LEIDEN_FILMS=([01])$/m)?.[1];
    expect(enabled).toBeDefined();
    expect(config.define["process.env.NEXT_PUBLIC_LEIDEN_FILMS"]).toBe(JSON.stringify(enabled));
    expect(config.r2_buckets[0].bucket_name).not.toBe(config.env.local.r2_buckets[0].bucket_name);
  });

  it("uses the same availability status on cards without sending the production manifest", () => {
    for (const { locationId, video } of locationMediaManifest) {
      expect(isLocationVideoPlanned(locationId)).toBe(video.status !== "not-planned");
      expect(isLocationVideoPublished(locationId)).toBe(video.status === "published");
    }
    expect(isLocationVideoPublished("toString")).toBe(false);
    expect(isLocationVideoPlanned("unknown")).toBe(false);
  });

  it("covers every Leiden story location exactly once", () => {
    const ids = locationMediaManifest.map((entry) => entry.locationId);
    expect(ids).toEqual(locations.map((location) => location.id));
    for (const id of Object.keys(publishedVideos)) if (id !== "WELCOME") expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(locationMediaManifest.map((entry) => entry.slug)).size).toBe(locationMediaManifest.length);
    expect(locationMediaManifest.map((entry) => entry.slug)).toEqual(locations.map((location) => location.slug));
  });

  it("covers the welcome film, every circuit stop and six additional stories", () => {
    const planned = locationMediaManifest
      .filter((entry) => entry.video.status === "planned")
      .map((entry) => entry.locationId);
    expect(new Set(selectedFilmIds).size).toBe(19);
    expect(leidenCircuit).toHaveLength(13);
    expect(selectedFilmIds).toEqual(expect.arrayContaining(leidenCircuit));
    expect(selectedFilmIds.filter(id => !leidenCircuit.includes(id))).toEqual(["L009","L013","L022","L025","L032","L036"]);
    expect(filmLengths.WELCOME).toBe(44);
    expect(Object.values(filmLengths).reduce((a,b) => a+b, 0)).toBe(1174);
    if (publishedVideos.WELCOME) {
      expect(Object.values(publishedVideos).filter(v => v?.aiImpression)).toHaveLength(10);
      expect(publishedVideos.L023?.aiImpression).toBe(true);
      expect(publishedVideos.L009?.aiImpression).toBe(false);
    }
    expect(Object.keys(publishedVideos)).toEqual(process.env.NEXT_PUBLIC_LEIDEN_FILMS === "1" ? Object.keys(filmLengths) : []);
    expect(planned).toEqual([...selectedFilmIds].sort().filter((id) => !publishedVideos[id]));
  });

  it("requires explicit rights and keeps premium delivery identifiers out of public data", () => {
    const serialized = JSON.stringify(locationMediaManifest);
    expect(serialized).not.toMatch(/streamId|videoUid|playbackUrl|cloudflare/i);
    for (const entry of locationMediaManifest) {
      expect(entry.current.rights).toBeTruthy();
      expect(entry.historical.rights).toBeTruthy();
      expect(entry.current.brief.length).toBeGreaterThan(30);
      expect(entry.historical.brief.length).toBeGreaterThan(30);
      expect(entry.video.delivery).toBe("private-after-access-check");
    }
  });

  it("requires complete metadata before a video can be published", () => {
    for (const entry of locationMediaManifest) {
      if (entry.video.status === "filmed" || entry.video.status === "published") {
        expect(entry.video.poster).toBe(`/api/premium/media/${entry.locationId}/poster.webp`);
        expect(entry.video.durationSeconds).toBeGreaterThan(0);
      }
      if (entry.video.status === "published") {
        expect(existsSync("public" + entry.video.poster)).toBe(false);
        expect(entry.video.previewReady).toBe(false);
        if (!entry.historicalAiAllowed) expect(entry.video.aiImpression).toBe(false);
        expect(Object.values(entry.video.captions)).toEqual(["ready", "ready", "ready"]);
      }
    }
  });

  it("forbids AI reconstruction for sensitive or well-documented archival stories", () => {
    const forbidden = locationMediaManifest
      .filter((entry) => !entry.historicalAiAllowed)
      .map((entry) => entry.locationId);
    expect(forbidden).toEqual(["L009", "L012", "L014"]);
  });
});
