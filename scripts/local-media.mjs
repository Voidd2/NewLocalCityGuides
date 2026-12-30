import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { mediaObjectKey } from "../src/lib/media-keys.mjs";

// Use only the playback files. Ignore project notes, contact sheets and masters.
export const playbackFiles = {
  "video.mp4": "video/mp4",
  "audio-en.mp3": "audio/mpeg",
  "poster.webp": "image/webp",
  "nl.vtt": "text/vtt; charset=utf-8",
  "en.vtt": "text/vtt; charset=utf-8",
  "de.vtt": "text/vtt; charset=utf-8",
};

export function localMediaAssets(directory) {
  const ids = readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^(WELCOME|L\d{3})$/.test(entry.name))
    .map((entry) => entry.name);
  if (!ids.length) throw new Error("Provide a folder containing a WELCOME or Lxxx directory.");
  return ids.flatMap((id) => Object.entries(playbackFiles).map(([name, mime]) => {
    const path = join(directory, id, name);
    const stat = statSync(path);
    if (!stat.isFile() || !stat.size) throw new Error(`Missing or empty media: ${id}/${name}`);
    return { path, id, name, mime, key: mediaObjectKey(id, name) };
  }));
}
