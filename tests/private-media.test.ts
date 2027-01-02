import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET, HEAD } from "../src/app/api/premium/media/[id]/[name]/route";
import { resolveMedia } from "../src/lib/media-delivery";

// Keep this independent of release dates and real media. Session grants are
// exercised against the in-memory database in session.test.ts.
vi.mock("server-only", () => ({}));
vi.mock("../src/data/published-videos", async (original) => {
  const release = { durationSeconds: 2, aiImpression: false };
  return {
    ...await original<typeof import("../src/data/published-videos")>(),
    publishedVideos: {
      WELCOME: release, L001: release, L023: release, L999: release,
      L009: { ...release, aiImpression: true },
    },
  };
});
vi.mock("@/lib/private-response", () => import("../src/lib/private-response"));
vi.mock("@/lib/media-delivery", () => import("../src/lib/media-delivery"));
const user = vi.hoisted(() => ({ id: "local", hasPaid: false }));
vi.mock("@/lib/session-server", () => ({
  requireSession: async () => user,
}));

const bucket = vi.hoisted(() => ({ head: vi.fn(), get: vi.fn() }));
const trial = vi.hoisted(() => ({ film: "L001" as string | null }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: async () => ({ env: { CWS_MEDIA: bucket, CWS_AUTH_DB: {
  prepare: () => ({ bind: () => ({ first: async () => trial.film ? { film_id: trial.film } : null }) }),
} } }) }));

const vtt = "WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nBrücke am Café\n";
const bytes = new TextEncoder().encode(vtt);
const metadata = { etag: "v1", size: bytes.length };
beforeEach(() => {
  user.hasPaid = true;
  trial.film = "L001";
  bucket.head.mockReset().mockResolvedValue(metadata);
  bucket.get.mockReset().mockImplementation(async (_key, { range }) => {
    const data = range ? bytes.slice(range.offset, range.offset + range.length) : bytes;
    return { ...metadata, body: new Response(data).body };
  });
});

function request(id: string, name: string, init?: RequestInit) {
  const handler = init?.method === "HEAD" ? HEAD : GET;
  return handler(new Request(`https://local.test/api/premium/media/${id}/${name}`, init), {
    params: Promise.resolve({ id, name }),
  });
}

describe("private film releases", () => {
  it("only maps the six allowed object names on a released stop or intro", async () => {
    const types = {
      "video.mp4": "video/mp4", "audio-en.mp3": "audio/mpeg", "poster.webp": "image/webp",
      "nl.vtt": "text/vtt; charset=utf-8", "en.vtt": "text/vtt; charset=utf-8", "de.vtt": "text/vtt; charset=utf-8",
    };
    for (const id of ["WELCOME", "L001", "L023"]) {
      for (const [name, mime] of Object.entries(types)) {
        const version = (id === "WELCOME" && name !== "poster.webp") ||
          (id === "L001" && name === "video.mp4") ? "v4" : "v2";
        expect(resolveMedia(id, name)).toEqual({ key: `leiden-${version}-${id}-${name}`, mime });
      }
    }
    for (const id of ["welcome", "toString", "../WELCOME", "L002", "L009", "L999"]) {
      for (const name of Object.keys(types)) expect(resolveMedia(id, name)).toBeNull();
    }
    for (const name of ["en.vtt.bak", "es.vtt", "audio-nl.mp3", "poster.jpg", "../L023/video.mp4"]) {
      expect((await request("WELCOME", name)).status).toBe(404);
    }
    expect(bucket.head).not.toHaveBeenCalled();
  });

  it("streams UTF-8 WebVTT intact to a signed-in free account", async () => {
    user.hasPaid = false;
    const response = await request("WELCOME", "de.vtt");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/vtt; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("content-length")).toBe(String(bytes.length));
    expect(await response.text()).toBe(vtt);
  });

  it("denies every other film asset before touching storage on a free account", async () => {
    user.hasPaid = false;
    for (const asset of ["video.mp4", "audio-en.mp3", "poster.webp", "de.vtt", "nl.vtt", "en.vtt"]) {
      expect((await request("L023", asset, { method: "HEAD" })).status).toBe(403);
      expect((await request("L023", asset, { headers: { Range: "bytes=0-5" } })).status).toBe(403);
    }
    expect(bucket.head).not.toHaveBeenCalled();
    expect((await request("L001", "video.mp4")).status).toBe(200);
  });

  it("only opens the complete Burcht set after the trial visitor chooses that stop", async () => {
    user.hasPaid = false;
    const files = ["video.mp4", "audio-en.mp3", "poster.webp", "de.vtt", "nl.vtt", "en.vtt"];
    for (const other of [null, "L023"]) {
      trial.film = other;
      for (const name of files) expect((await request("L001", name)).status).toBe(403);
    }
    expect(bucket.head).not.toHaveBeenCalled();
    expect(bucket.get).not.toHaveBeenCalled();
    trial.film = "L001";
    for (const name of files) {
      expect((await request("L001", name)).status).toBe(200);
      expect(bucket.head).toHaveBeenLastCalledWith(`leiden-${name === "video.mp4" ? "v4" : "v2"}-L001-${name}`);
    }
  });

  it("serves metadata and rejects multiple ranges without loading any bytes", async () => {
    const response = await request("L023", "video.mp4", { method: "HEAD" });
    expect(response.status).toBe(200);
    expect(response.body).toBeNull();
    expect(response.headers.get("accept-ranges")).toBe("bytes");
    expect(response.headers.get("content-length")).toBe(String(bytes.length));
    const invalid = await request("L023", "video.mp4", { headers: { Range: "bytes=0-1,4-5" } });
    expect(invalid.status).toBe(416);
    expect(invalid.headers.get("content-range")).toBe(`bytes */${bytes.length}`);
    expect(bucket.get).not.toHaveBeenCalled();
  });

  it("seeks on the current release and restarts the stream on a stale If-Range", async () => {
    const headers = { Range: "bytes=-5", "If-Range": '"v1"' };
    const seek = await request("WELCOME", "audio-en.mp3", { headers });
    expect(seek.status).toBe(206);
    expect(seek.headers.get("etag")).toBe('"v1"');
    expect(seek.headers.get("content-length")).toBe("5");
    expect(new Uint8Array(await seek.arrayBuffer())).toEqual(bytes.slice(-5));
    const changed = await request("WELCOME", "audio-en.mp3", { headers: { ...headers, "If-Range": '"old"' } });
    expect(changed.status).toBe(200);
    expect(new Uint8Array(await changed.arrayBuffer())).toEqual(bytes);
  });

  it("fails closed on missing, replaced, or inaccessible objects without disclosing storage details", async () => {
    bucket.head.mockResolvedValueOnce(null);
    expect((await request("L023", "poster.webp")).status).toBe(404);
    bucket.get.mockResolvedValueOnce(metadata).mockRejectedValueOnce(new Error("storage details"));
    for (const name of ["video.mp4", "audio-en.mp3"]) {
      const response = await request("L023", name);
      expect(response.status).toBe(503);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      expect(await response.json()).toEqual({ error: "media_unavailable" });
    }
  });
});
