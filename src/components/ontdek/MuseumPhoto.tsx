"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useLocale } from "next-intl";
import { museumImages } from "@/data/museum-intro";
import type { Locale } from "@/i18n/config";

export function MuseumPhoto({ id, exterior, name }: { id: string; exterior: string; name: string }) {
  const locale = useLocale() as Locale;
  const [outside, setOutside] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const exhibit = museumImages[id];
  if (!exhibit) return null;
  const labels = {
    nl: ["Binnen", "Gebouw"], en: ["Inside", "Building"], de: ["Innen", "Gebäude"],
  }[locale];
  return <div className="detail-photo" style={{ touchAction: "pan-y pinch-zoom" }}
    onTouchStart={event => {
      const touch = event.touches[0];
      start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    }}
    onTouchEnd={event => {
      const touch = event.changedTouches[0];
      if (!start.current || !touch) return;
      const dx = touch.clientX - start.current.x;
      if (Math.abs(dx) > Math.max(40, Math.abs(touch.clientY - start.current.y))) setOutside(dx < 0);
      start.current = null;
    }}>
    <Image key={outside ? exterior : exhibit.src} src={outside ? exterior : exhibit.src}
      alt={outside ? name + " · " + labels[1] : exhibit.alt[locale]} fill loading="eager"
      sizes="(min-width:860px) 44vw, 95vw" className="object-cover object-[50%_35%]" />
    <div role="group" aria-label={name} className="absolute inset-x-0 bottom-3 mx-auto flex w-fit rounded-full bg-navy-900/90 p-1 text-sm font-bold text-white">
      {labels.map((label, index) => <button key={label} type="button" aria-pressed={outside === (index === 1)}
        onClick={() => setOutside(index === 1)} className="min-h-11 cursor-pointer rounded-full px-4 aria-pressed:bg-white aria-pressed:text-navy-900">
        {label}
      </button>)}
    </div>
  </div>;
}
