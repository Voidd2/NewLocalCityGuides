import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import photos from "../src/data/guide-photos.json";
import sizes from "../src/data/photo-sizes.json";
import loader from "../src/lib/photo-loader";

it("keeps originals and never asks for an upscaled file or a non-existent size", () => {
  const widths = [...sizes.imageSizes, ...sizes.deviceSizes];
  expect([...widths].sort((a,b) => a-b)).toEqual(widths);
  expect(Object.keys(photos).length).toBeGreaterThan(40);
  for (const [src, [hash, max]] of Object.entries(photos)) {
    expect(existsSync("public" + src)).toBe(true);
    expect(src).toMatch(/^\/images\/(leiden|locations|museums|routes|spots)\//);
    expect(hash).toMatch(/^[a-f0-9]{16}$/);
    for (const width of widths) {
      expect(loader({ src, width })).toBe("/cws-img/" + hash + "-" + Math.min(width, Number(max)) + ".webp");
    }
  }
});

it("leaves protected film requests and unknown URLs untouched", () => {
  for (const src of ["/api/films/L001/poster.webp", "/images/leiden/avond.jpg?v=2", "https://example.org/a.jpg", "/new/image.png"]) {
    expect(loader({ src, width: 640 })).toEqual(src);
  }
  expect(loader({ src: "/images/leiden/avond.jpg", width: 650 })).toMatch(/-828\.webp$/);
});
