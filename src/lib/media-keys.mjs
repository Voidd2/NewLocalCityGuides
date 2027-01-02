// Each edit only replaces its own files. Unchanged tracks keep their prior key.
const remasteredFilms = new Set([
  "WELCOME", "L001", "L002", "L003", "L006", "L010", "L013", "L015", "L016",
  "L017", "L019", "L022", "L024", "L025", "L031", "L032", "L036", "L039",
]);
const revisedNarration = new Set(["WELCOME", "L009", "L015"]);
const revisedPicture = new Set(["L001", "L019", "L024", "L031", "L036"]);

/** Call only after validating the asset name and film ID. */
export function mediaObjectKey(id, name, beta = false) {
  // Only the watermarked picture changes. The other five assets stay on their original revisions.
  if (beta === true && name === "video.mp4") return `leiden-v5-${id}-video.mp4`;
  const updated = (revisedNarration.has(id) && name !== "poster.webp")
    || (revisedPicture.has(id) && name === "video.mp4")
    || (id === "L022" && name === "de.vtt");
  const version = updated ? "v4" : name === "video.mp4" && remasteredFilms.has(id) ? "v3" : "v2";
  return `leiden-${version}-${id}-${name}`;
}
