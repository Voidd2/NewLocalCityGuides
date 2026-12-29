"use client";

import type { ImageLoaderProps } from "next/image";
import photos from "../data/guide-photos.json";
import sizes from "../data/photo-sizes.json";

const widths = [...sizes.imageSizes, ...sizes.deviceSizes];

export default function photoLoader({ src, width }: ImageLoaderProps): string {
  if (!Object.hasOwn(photos, src)) return src;
  const [key, max] = photos[src as keyof typeof photos];
  const variant = Math.min(widths.find(size => size >= width) ?? widths[widths.length - 1], Number(max));
  return "/cws-img/" + key + "-" + variant + ".webp";
}
