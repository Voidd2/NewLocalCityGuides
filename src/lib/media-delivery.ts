import { getLocationById } from "../data/locations";
import { getLocationMediaManifest } from "../data/media-manifest";
import { privateHeaders, privateJson } from "./private-response";

type Media = { key: string; mime: string };
type ByteRange = { offset: number; length: number };
type ObjectMetadata = { size: number; etag: string };
type MediaBucket = {
  head(key: string): Promise<ObjectMetadata | null>;
  get(key: string, options: { range?: ByteRange; onlyIf: { etagMatches: string } }):
    Promise<(ObjectMetadata & { body?: ReadableStream<Uint8Array> }) | null>;
};

// Only published, explicitly supported assets have a key. Never map arbitrary URL paths into R2.
export function resolveMedia(id: string, name: string): Media | null {
  const location = getLocationById(id);
  if (!location) return null;
  const prefix = `leiden/${id}/`;
  if (location.audioGuide && name === `audio-${location.audioGuide.language}.mp3`) {
    return { key: prefix + name, mime: "audio/mpeg" };
  }
  const manifest = getLocationMediaManifest(id);
  const video = manifest?.video;
  if (video?.status !== "published") return null;
  if (!manifest?.historicalAiAllowed && video.aiImpression) return null;
  if (name === "video.mp4") return { key: prefix + name, mime: "video/mp4" };
  const locale = name.split(".")[0];
  if ((locale === "nl" || locale === "en" || locale === "de") &&
      name === locale + ".vtt" && video.captions[locale] === "ready") {
    return { key: prefix + name, mime: "text/vtt; charset=utf-8" };
  }
  return null;
}

// HTML media elements use a single byte range for seeking, including suffix requests.
export function parseByteRange(value: string, size: number): ByteRange | null {
  const parts = /^bytes=(\d*)-(\d*)$/i.exec(value.trim());
  if (!parts || (!parts[1] && !parts[2]) || size <= 0) return null;
  const start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]));
  const end = parts[1] && parts[2] ? Math.min(Number(parts[2]), size - 1) : size - 1;
  if (start >= size || start > end) return null;
  return { offset: start, length: end - start + 1 };
}

export async function streamMedia(request: Request, bucket: MediaBucket, media: Media) {
  const metadata = await bucket.head(media.key);
  if (!metadata || !metadata.size) return privateJson({ error: "media_unavailable" }, 404);
  const { size, etag } = metadata;
  const headers = new Headers(privateHeaders);
  headers.set("Content-Type", media.mime);
  headers.set("Accept-Ranges", "bytes");
  const requested = request.method === "HEAD" ? null : request.headers.get("range");
  const range = requested === null ? undefined : parseByteRange(requested, size);
  if (range === null) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  if (range) headers.set("Content-Range", `bytes ${range.offset}-${range.offset + range.length - 1}/${size}`);
  headers.set("Content-Length", String(range?.length ?? size));
  if (request.method === "HEAD") return new Response(null, { headers });
  const object = await bucket.get(media.key, { range, onlyIf: { etagMatches: etag } });
  if (!object?.body) return privateJson({ error: "media_unavailable" }, 503);
  return new Response(object.body, { status: range ? 206 : 200, headers });
}
