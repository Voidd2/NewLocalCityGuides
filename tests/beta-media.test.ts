import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, expect, it, vi } from "vitest";
import { localMediaAssets, playbackFiles } from "../scripts/local-media.mjs";
import { filmLengths } from "../src/data/film-selection";
import { mediaObjectKey } from "../src/lib/media-keys.mjs";
import { resolveMedia } from "../src/lib/media-delivery";

vi.hoisted(() => {
  vi.stubEnv("NEXT_PUBLIC_LEIDEN_FILMS", "1");
  vi.stubEnv("NEXT_PUBLIC_CWS_BETA", "1");
});
afterAll(() => vi.unstubAllEnvs());

it("selects only the 20 marked pictures during beta and preserves every other revision", () => {
  const keys = new Set<string>();
  for (const id of Object.keys(filmLengths)) {
    for (const name of Object.keys(playbackFiles)) {
      const standard = mediaObjectKey(id, name);
      const expected = name === "video.mp4" ? "leiden-v5-" + id + "-video.mp4" : standard;
      expect(resolveMedia(id, name, false)?.key).toBe(standard);
      expect(resolveMedia(id, name, true)?.key).toBe(expected);
      expect(resolveMedia(id, name)?.key).toBe(expected);
      if (standard !== expected) keys.add(expected);
    }
  }
  expect(keys.size).toBe(20);
  expect(resolveMedia("L999", "video.mp4", true)).toBeNull();
  expect(resolveMedia("L001", "original.mp4", true)).toBeNull();
});

it("rejects mixed or modified local playback packages before a local seed", () => {
  const root = mkdtempSync(join(tmpdir(), "cws-media-fixture-"));
  try {
    const directory = join(root, "Film");
    const files = join(directory, "L001");
    mkdirSync(files, { recursive: true });
    const checksums = Object.keys(playbackFiles).map(name => {
      writeFileSync(join(files, name), name);
      return createHash("sha256").update(name).digest("hex") + "  Film/L001/" + name;
    });
    expect(() => localMediaAssets(directory, true)).toThrow(/NEXT_PUBLIC_CWS_BETA/);
    expect(localMediaAssets(directory, false).map(item => item.key)).toContain("leiden-v4-L001-video.mp4");
    writeFileSync(join(root, "Kwaliteitscontrole-PRIVE.csv"), "id\nL001");
    writeFileSync(join(root, "SHA256-PRIVE.txt"), checksums.join("\r\n"));
    expect(() => localMediaAssets(directory, false)).toThrow(/NEXT_PUBLIC_CWS_BETA/);
    expect(localMediaAssets(directory).map(item => item.key)).toContain("leiden-v5-L001-video.mp4");
    writeFileSync(join(files, "video.mp4"), "wrong file");
    expect(() => localMediaAssets(directory, true)).toThrow(/Playback file mismatch/);
  } finally {
    rmSync(root, { recursive: true });
  }
});
