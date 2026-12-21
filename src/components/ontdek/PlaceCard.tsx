"use client";
import { useSyncExternalStore } from "react";
import { archivalImages } from "@/data/archival-images";
import { museumImages, museumIntro } from "@/data/museum-intro";
import type { Locale } from "@/i18n/config";
import Image from "next/image";
import { Heart, ArrowUpRight, Landmark, Store } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import styles from "./PlaceCard.module.css";

const KEY = "cws:favourites:v1";
let memory: string | null = null;
const server = () => "";
function snapshot() {
  try {
    return memory ?? localStorage.getItem(KEY) ?? "";
  } catch {
    return memory ?? "";
  }
}
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener(KEY, fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener(KEY, fn);
  };
}
export function useFavourites() {
  const saved = useSyncExternalStore(subscribe, snapshot, server);
  return new Set(saved.split(",").filter(Boolean));
}

export function Favourite({ id, name }: { id: string; name: string }) {
  const t = useTranslations("walk");
  const saved = useFavourites();
  const active = saved.has(id);
  function toggle() {
    const next = new Set(snapshot().split(",").filter(Boolean));
    if (next.has(id)) next.delete(id);
    else next.add(id);
    const value = [...next].join(",");
    try {
      localStorage.setItem(KEY, value);
      memory = null;
    } catch {
      memory = value;
    }
    window.dispatchEvent(new Event(KEY));
  }
  return (
    <button
      aria-pressed={active}
      className="save-place"
      onClick={toggle}
      aria-label={t(active ? "unsave" : "save", { name })}
    >
      <Heart size={20} strokeWidth={1.9} fill={active ? "currentColor" : "none"} />
    </button>
  );
}

export type PlaceProps = {
  id: string;
  name: string;
  href: string;
  image: string | null;
  label: string;
  distance?: string;
  intro?: string;
  local?: boolean;
};
export function PlaceCard({ id, name, href, image, label, distance, intro, local }: PlaceProps) {
  const Symbol = local ? Store : Landmark;
  const t = useTranslations("walk");
  const locale = useLocale() as Locale;
  const exhibit = museumImages[id];
  const summary = museumIntro[id]?.[locale] ?? (!image && intro);
  return (
    <article className={`place-card ${image ? "with-photo" : "no-photo"} ${image && summary ? styles.museum : ""}`}>
      <Link href={href} className="place-link">
        {image ? (
          <Image src={exhibit?.src ?? image} alt={exhibit?.alt[locale] ?? ""} sizes="(min-width: 860px) 25vw, 90vw" className="object-cover" fill />
        ) : (
          <Symbol size={35} strokeWidth={1.35} />
        )}
        <div className="place-caption">
          <small>
            {archivalImages.has(id) ? [t("archive"), distance].filter(Boolean).join(" · ") : (distance ?? label)}
          </small>
          <h3>{name}</h3>
          {summary && <p>{summary}</p>}
        </div>
      </Link>
      <Favourite id={id} name={name} />
    </article>
  );
}

export function AllPlacesLink() {
  const t = useTranslations("walk");
  return (
    <Link href="/ontdek" className="walk-text-link">
      {t("all")}
      <ArrowUpRight size={19} />
    </Link>
  );
}
