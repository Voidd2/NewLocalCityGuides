import { ChevronDown, MapPin } from "lucide-react";
import type { PublicRoutePreviewData } from "../../data/public-route-seo";
import type { Locale } from "../../i18n/config";
import { Directions } from "../map/Directions";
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
      nl: "Zoek de poort met de leeuw erboven. Je kunt het eerste verhaal al beneden lezen, vóór de trap.",
      en: "Look for the gate with a lion on top. You can read the first story here without climbing the steps.",
      de: "Such das Tor mit dem Löwen darüber. Du kannst die erste Geschichte schon unten vor der Treppe lesen.",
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
          <Directions place={start} locale={locale} cycling={cycling} compact linkClassName={styles.directions} />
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
