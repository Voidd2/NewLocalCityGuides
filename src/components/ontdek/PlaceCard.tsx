"use client";
import { useState, useSyncExternalStore } from "react";
import { archivalImages } from "@/data/archival-images";
import { museumImages, museumIntro } from "@/data/museum-intro";
import { ticketFor } from "../../data/affiliate-offers";
import { PartnerTicket } from "../activiteiten/PartnerTicket";
import { placePreview, visitLabel } from "@/lib/place-previews";
import type { Locale } from "@/i18n/config";
import Image from "next/image";
import { Heart, ArrowUpRight, Landmark, Store, Ticket } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { favouriteIds, favouriteSnapshot, hasLegacyFavourites, importFavourites, subscribeFavourites, toggleFavourite } from "../../lib/favourites";
import styles from "./PlaceCard.module.css";

const server = () => "";
export function useFavourites() {
  const { user } = useAuth();
  const saved = useSyncExternalStore(subscribeFavourites, () => favouriteSnapshot(user?.id), server);
  return favouriteIds(saved);
}

const restore = {
  nl: ["Er staan nog favorieten uit een eerdere versie in deze browser. Neem ze alleen over als ze van jou zijn.", "Mijn oude favorieten overnemen", "De lijst kon niet blijvend worden opgeslagen. Je oude favorieten zijn bewaard."],
  en: ["This browser has favourites from an earlier version. Only import them if they are yours.", "Import my old favourites", "We couldn't save the list permanently. Your old favourites have been kept."],
  de: ["In diesem Browser sind ältere Favoriten vorhanden. Übernimm sie nur, wenn sie dir gehören.", "Meine alten Favoriten übernehmen", "Die Liste konnte nicht dauerhaft gespeichert werden. Deine alten Favoriten bleiben erhalten."],
};

export function PreviousFavourites() {
  const { user } = useAuth();
  const [failed, setFailed] = useState(false);
  const available = useSyncExternalStore(subscribeFavourites, hasLegacyFavourites, () => false);
  const labels = restore[useLocale() as Locale];
  if (!user || !available) return null;
  return <aside className="my-3 rounded-2xl bg-white p-4 text-sm">
    <p>{labels[0]}</p>
    <button className="min-h-11 font-bold underline" onClick={() => setFailed(!importFavourites(user.id))}>{labels[1]}</button>
    {failed && <p role="status">{labels[2]}</p>}
  </aside>;
}

export function Favourite({ id, name }: { id: string; name: string }) {
  const t = useTranslations("walk");
  const { user } = useAuth();
  const active = useFavourites().has(id);
  if (!user) return null;
  return (
    <button
      aria-pressed={active}
      className="save-place"
      onClick={() => toggleFavourite(user.id, id)}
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
  headingLevel?: 2 | 3;
};
export function PlaceCard({ id, name, href, image, label, distance, intro, local, headingLevel = 3 }: PlaceProps) {
  const Symbol = local ? Store : Landmark;
  const t = useTranslations("walk");
  const locale = useLocale() as Locale;
  const exhibit = museumImages[id];
  const offer = ticketFor(id, locale, "discover");
  const partner = offer?.provider === "GetYourGuide";
  const summary = museumIntro[id]?.[locale] ?? ((!image || partner) && intro);
  const visit = partner || (placePreview(id) === "ticket" && !!museumIntro[id]);
  const classes = [
    "place-card", image ? "with-photo" : "no-photo",
    image && (summary || partner) && styles.museum,
    visit && styles.bookable,
    partner && styles.partner,
  ].filter(Boolean).join(" ");
  return (
    <article className={classes}>
      <Link href={href} className="place-link">
        {image ? (
          <span className="absolute inset-0 -z-2">
            <Image src={exhibit?.src ?? image} alt={exhibit?.alt[locale] ?? ""} sizes="(min-width: 860px) 25vw, 90vw" className="object-cover" fill />
          </span>
        ) : (
          <Symbol size={35} strokeWidth={1.35} />
        )}
        <div className="place-caption">
          <small>
            {archivalImages.has(id) ? [t("archive"), distance].filter(Boolean).join(" · ") : (distance ?? label)}
          </small>
          <h3 aria-level={headingLevel}>{name}</h3>
          {summary && <p>{summary}</p>}
        </div>
      </Link>
      {partner ? <PartnerTicket offer={offer} context="photo" /> : visit && <Link className={styles.visit} href={href + "#tickets"}>
        <Ticket size={17} aria-hidden />{visitLabel[locale]}<span className="sr-only"> {name}</span>
      </Link>}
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
