import { ArrowUpRight, ChevronDown, MapPin } from "lucide-react";
import type { PublicRoutePreviewData } from "../../data/public-route-seo";
import type { Locale } from "../../i18n/config";
import { directions } from "../../lib/guide-navigation";
import type { GeoPoint } from "../../lib/route-engine";
import styles from "./BeforeDeparture.module.css";

type Departure = {
  name: string;
  street: string;
  coords: GeoPoint;
  tip: Record<Locale, string>;
};

// Public meeting points at street level. Keep the itinerary behind the guide boundary.
const departures: Partial<Record<string, Departure>> = {
  "centrum-route": {
    name: "De Burcht",
    street: "Burgsteeg",
    // The gate, before the stairs. https://www.openstreetmap.org/node/473208777
    coords: { lat: 52.1587506, lng: 4.4929145 },
    tip: {
      nl: "Je kunt het eerste verhaal al bij de poort aan de Burgsteeg openen, vóór de trap.",
      en: "You can open the first story at the gate on Burgsteeg, before the steps.",
      de: "Du kannst die erste Geschichte schon am Tor in der Burgsteeg vor der Treppe öffnen.",
    },
  },
  "buiten-de-stad": {
    name: "Molen De Valk",
    street: "Lammermarkt",
    // Cycle path beside the mill, not the museum entrance. https://www.openstreetmap.org/way/29556840
    coords: { lat: 52.1645884, lng: 4.4861395 },
    tip: {
      nl: "Stap bij de molen af en ga naast het fietspad staan om het eerste verhaal te openen.",
      en: "Dismount by the windmill and move off the cycle path before opening the first story.",
      de: "Steig an der Mühle ab und geh mit dem Rad zur Seite, bevor du die erste Geschichte öffnest.",
    },
  },
  "markt-en-ambacht": {
    name: "Koornbrug",
    street: "Nieuwe Rijn",
    // https://www.openstreetmap.org/node/4126662081
    coords: { lat: 52.1580264, lng: 4.492141 },
    // https://www.visitleiden.nl/nl/doen/winkelen/de-leidse-markt
    tip: {
      nl: "Op woensdag en zaterdag is er langs de Nieuwe Rijn doorgaans markt van 08.00 tot 17.00 uur.",
      en: "The market along Nieuwe Rijn usually runs from 8 am to 5 pm on Wednesdays and Saturdays.",
      de: "Mittwochs und samstags ist am Nieuwe Rijn in der Regel von 8 bis 17 Uhr Markt.",
    },
  },
};

const labels = {
  nl: {
    title: "Voor vertrek",
    start: "Aanbevolen startpunt",
    directions: "Naar de start in Google Maps",
    walking: "Looptijd",
    cycling: "Fietstijd",
    total: "Totaal met stops",
    around: "ca.",
    estimate: (speed: number) =>
      `We rekenen met ${speed} km/u. De totale tijd is inclusief de verhalen, zonder lange pauzes of museumbezoek.`,
  },
  en: {
    title: "Before you go",
    start: "Suggested starting point",
    directions: "Get directions in Google Maps",
    walking: "Walking time",
    cycling: "Cycling time",
    total: "Total with stops",
    around: "about",
    estimate: (speed: number) =>
      `Estimated at ${speed} km/h. The total includes time for stories but excludes long breaks and museum visits.`,
  },
  de: {
    title: "Vor dem Start",
    start: "Empfohlener Startpunkt",
    directions: "Zum Start mit Google Maps",
    walking: "Gehzeit",
    cycling: "Fahrzeit",
    total: "Gesamt mit Stopps",
    around: "ca.",
    estimate: (speed: number) =>
      `Wir rechnen mit ${speed} km/h. Die Gesamtzeit umfasst die Geschichten, ohne längere Pausen oder Museumsbesuche.`,
  },
};

export function BeforeDeparture({ route, locale }: { route: PublicRoutePreviewData; locale: Locale }) {
  const start = departures[route.slug];
  if (!start) return null;

  const t = labels[locale];
  const cycling = route.type === "cycling";
  const speed = cycling ? 12 : 4;
  const km = Number.parseFloat(route.distance.replace(",", "."));
  const minutes = 5 * Math.round(((km / speed) * 60) / 5);
  const href = directions({ id: route.slug, name: start.name, coords: start.coords }, cycling);

  return (
    <details className={styles.departure}>
      <summary>
        <MapPin size={19} aria-hidden="true" />
        <strong>{t.title}</strong>
        <span>{start.name}</span>
        <ChevronDown className={styles.chevron} size={19} aria-hidden="true" />
      </summary>
      <div className={styles.panel}>
        <div>
          <div className={styles.label}>{t.start}</div>
          <strong>{start.name} · {start.street}</strong>
          <a className={styles.directions} href={href} target="_blank" rel="noreferrer">
            {t.directions} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        <div>
          <dl className={styles.times}>
            <div>
              <dt className={styles.label}>{t[route.type]}</dt>
              <dd>{t.around} {minutes} min</dd>
            </div>
            <div>
              <dt className={styles.label}>{t.total}</dt>
              <dd>{route.duration[locale]}</dd>
            </div>
          </dl>
          <p>{t.estimate(speed)}</p>
        </div>
        <div className={styles.tip}>
          <p>{start.tip[locale]}</p>
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
        </div>
      </div>
    </details>
  );
}
