// Only these MP4 files were remastered. Sidecars and the two other films stay on v2.
const remasteredFilms = new Set([
  "WELCOME", "L001", "L002", "L003", "L006", "L010", "L013", "L015", "L016",
  "L017", "L019", "L022", "L024", "L025", "L031", "L032", "L036", "L039",
]);

/** Call only after validating the asset name and film ID. */
export function mediaObjectKey(id, name) {
  const version = name === "video.mp4" && remasteredFilms.has(id) ? "v3" : "v2";
  return `leiden-${version}-${id}-${name}`;
}
