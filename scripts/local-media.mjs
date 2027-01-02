import { createHash } from "node:crypto";
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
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

export function localMediaAssets(directory, beta = process.env.NEXT_PUBLIC_CWS_BETA === "1") {
  // Never seed an ordinary recording under a watermarked key, or the reverse.
  const isMarkedPack = existsSync(join(directory, "..", "Kwaliteitscontrole-PRIVE.csv"));
  if ((beta === true) !== isMarkedPack) throw new Error("Choose the playback folder matching NEXT_PUBLIC_CWS_BETA.");
  const checksums = beta === true
    ? new Set(readFileSync(join(directory, "..", "SHA256-PRIVE.txt"), "utf8").split(/\r?\n/))
    : null;
  const ids = readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^(WELCOME|L\d{3})$/.test(entry.name))
    .map((entry) => entry.name);
  if (!ids.length) throw new Error("Provide a folder containing a WELCOME or Lxxx directory.");
  return ids.flatMap((id) => Object.entries(playbackFiles).map(([name, mime]) => {
    const path = join(directory, id, name);
    const stat = lstatSync(path);
    if (!stat.isFile() || !stat.size) throw new Error(`Missing or empty media: ${id}/${name}`);
    if (checksums) {
      const digest = createHash("sha256").update(readFileSync(path)).digest("hex");
      if (!checksums.has(`${digest}  Film/${id}/${name}`)) throw new Error(`Playback file mismatch: ${id}/${name}`);
    }
    return { path, id, name, mime, key: mediaObjectKey(id, name, beta) };
  }));
}
