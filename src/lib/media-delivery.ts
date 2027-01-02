export { mayStreamFilm } from "./trial-access";
import { filmLengths, historicalPhotoOnly } from "../data/film-selection";
import { publishedVideos } from "../data/published-videos";
import { isLocationVideoPublished } from "../data/video-status";
import { privateHeaders, privateJson } from "./private-response";
import { mediaObjectKey } from "./media-keys.mjs";
import { betaEnabled } from "./beta";

type Media = { key: string; mime: string };
type ByteRange = { offset: number; length: number };
type ObjectMetadata = { size: number; etag: string };
type MediaBucket = {
  head(key: string): Promise<ObjectMetadata | null>;
  get(key: string, options: { range?: ByteRange; onlyIf: { etagMatches: string } }):
    Promise<(ObjectMetadata & { body?: ReadableStream<Uint8Array> }) | null>;
};

// Only published, explicitly supported assets have a key. Never map arbitrary URL paths into R2.
export function resolveMedia(id: string, name: string, beta = betaEnabled): Media | null {
  // The intro is a release in its own right, not a stop on the map.
  if (!isLocationVideoPublished(id)) return null;
  if (!Object.hasOwn(filmLengths, id)) return null;
  if (historicalPhotoOnly.includes(id) && publishedVideos[id]?.aiImpression) return null;
  const key = mediaObjectKey(id, name, beta);
  if (name === "video.mp4") return { key, mime: "video/mp4" };
  if (name === "audio-en.mp3") return { key, mime: "audio/mpeg" };
  if (name === "poster.webp") return { key, mime: "image/webp" };
  const locale = name.split(".")[0];
  if ((locale === "nl" || locale === "en" || locale === "de") &&
      name === locale + ".vtt") {
    return { key, mime: "text/vtt; charset=utf-8" };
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
  if (!metadata || !Number.isSafeInteger(metadata.size) || metadata.size <= 0) {
    return privateJson({ error: "media_unavailable" }, 404);
  }
  const { size, etag } = metadata;
  if (!etag) return privateJson({ error: "media_unavailable" }, 503);
  const headers = new Headers(privateHeaders);
  headers.set("Content-Type", media.mime);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Accept-Ranges", "bytes");
  headers.set("ETag", `"${etag}"`);
  // Never splice a seek into an earlier version of a replaced recording.
  const ifRange = request.headers.get("if-range");
  const requested = request.method === "HEAD" || (ifRange !== null && ifRange !== headers.get("etag"))
    ? null : request.headers.get("range");
  const range = requested === null ? undefined : parseByteRange(requested, size);
  if (range === null) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  if (range) headers.set("Content-Range", `bytes ${range.offset}-${range.offset + range.length - 1}/${size}`);
  headers.set("Content-Length", String(range?.length ?? size));
  if (request.method === "HEAD") return new Response(null, { headers });
  const object = await bucket.get(media.key, { range, onlyIf: { etagMatches: etag } });
  if (!object?.body || object.etag !== etag) return privateJson({ error: "media_unavailable" }, 503);
  return new Response(object.body, { status: range ? 206 : 200, headers });
}
