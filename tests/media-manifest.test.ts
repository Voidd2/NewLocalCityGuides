import { describe, expect, it, vi } from "vitest";
import { locationMediaManifest } from "../src/data/media-manifest";
import { selectedFilmIds } from "../src/data/film-selection";
import { locations } from "../src/data/locations";
import { publishedVideos } from "../src/data/published-videos";
import { isLocationVideoPlanned, isLocationVideoPublished } from "../src/data/video-status";
import { existsSync } from "node:fs";

vi.mock("server-only", () => ({}));

describe("media manifest", () => {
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
    for (const id of Object.keys(publishedVideos)) expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(locationMediaManifest.map((entry) => entry.slug)).size).toBe(locationMediaManifest.length);
    expect(locationMediaManifest.map((entry) => entry.slug)).toEqual(locations.map((location) => location.slug));
  });

  it("marks only the fourteen selected video locations as planned", () => {
    const planned = locationMediaManifest
      .filter((entry) => entry.video.status === "planned")
      .map((entry) => entry.locationId);
    expect(new Set(selectedFilmIds).size).toBe(14);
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
        expect(entry.video.poster).toMatch(/^\/images\//);
        expect(entry.video.durationSeconds).toBeGreaterThan(0);
      }
      if (entry.video.status === "published") {
        expect(existsSync("public" + entry.video.poster)).toBe(true);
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
