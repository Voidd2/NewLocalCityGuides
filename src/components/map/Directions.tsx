import { Navigation } from "lucide-react";
import type { Locale } from "../../i18n/config";
import { appleDirections, directions, type DirectionsTarget } from "../../lib/guide-navigation";
import styles from "./Directions.module.css";

export const startHere = { nl: "Start hier", en: "Start here", de: "Hier starten" };

export const gpsCopy = {
  nl: {
    retry: "We bepalen je locatie opnieuw.",
    imprecise: "Je locatie is nog te onnauwkeurig. Buiten heb je vaak beter bereik.",
  },
  en: {
    retry: "Trying to update your location.",
    imprecise: "Your location is still too imprecise. Moving outside may help.",
  },
  de: {
    retry: "Dein Standort wird erneut ermittelt.",
    imprecise: "Dein Standort ist noch zu ungenau. Im Freien ist der Empfang oft besser.",
  },
};

const copy = {
  nl: { walk: "Te voet naar", bike: "Fietsroute naar", apple: "Apple Kaarten" },
  en: { walk: "Walking directions to", bike: "Cycling directions to", apple: "Apple Maps" },
  de: { walk: "Fußweg zum Ziel", bike: "Fahrradroute zum Ziel", apple: "Apple Karten" },
};

export interface DirectionsProps {
  place: DirectionsTarget;
  locale: Locale;
  cycling?: boolean;
  label?: string;
  compact?: boolean;
  className?: string;
  linkClassName?: string;
}

export function Directions({
  place,
  locale,
  cycling = false,
  label,
  compact,
  className = "",
  linkClassName,
}: DirectionsProps) {
  const t = copy[locale];
  const description = (cycling ? t.bike : t.walk) + " " + place.name;
  const providers = [
    { name: "Google Maps", href: directions(place, cycling) },
    { name: t.apple, href: appleDirections(place, cycling) },
  ];
  return (
    <span role="group" aria-label={description} className={`${styles.group} ${className}`}>
      {label && <span className={styles.label}>{label}</span>}
      {providers.map(({ name, href }) => (
        <a
          key={name}
          href={href}
          className={linkClassName ?? (compact ? styles.compact : styles.link)}
          aria-label={`${name} · ${description}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Navigation size={compact ? 14 : 16} aria-hidden="true" />
          {name}
        </a>
      ))}
    </span>
  );
}
