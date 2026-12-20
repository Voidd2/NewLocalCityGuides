import "server-only";
import { getLocationMediaManifest, type MediaAsset } from "@/data/media-manifest";

function photo({ src, alt }: MediaAsset) {
  return { src, alt, placeholder: "" };
}

// Only send the visible pair and player options. Authoring notes stay on the server.
export function comparisonFor(id: string) {
  const entry = getLocationMediaManifest(id);
  if (!entry?.current.src || !entry.historical.src) return null;
  return {
    current: photo(entry.current),
    historical: photo(entry.historical),
    isAiImpression: entry.historical.rights === "ai-impression",
  };
}

export function playerFor(id: string) {
  const video = getLocationMediaManifest(id)?.video;
  if (video?.status !== "published") return null;
  return { poster: video.poster, captions: video.captions, aiImpression: video.aiImpression };
}
