"use client";

import { useLocale } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps } from "react";
import { ArrowUpRight, BusFront, Footprints, LocateFixed, MapPin, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { isFreshFix } from "@/lib/guide-navigation";
import { useAuth } from "@/lib/auth-context";
import { loadWalkingNetwork } from "@/lib/use-walking-network";
import type { GeoPoint } from "@/lib/route-engine";
import { entrances, journeyUrl, visitJourney, timeLabel, type Timetable, type VisitJourney } from "@/lib/visit-journey";
import { LiveDeparture } from "./LiveDeparture";
import styles from "./JourneyPlanner.module.css";

const copy = {
  nl: {
    label: "Bus of lopen", close: "Sluiten", gps: "Gebruik mijn locatie", manual: "Of kies je vertrekpunt",
    help: "Je locatie blijft op je telefoon. In de kaartenapp kun je ook een adres invullen.",
    denied: "Geen nauwkeurige locatie. Kies een plek of vul je vertrekadres in de kaartenapp in.",
    loading: "Route zoeken…", outside: "Hier is geen lokale route beschikbaar. Probeer de kaarten hieronder.",
    walk: "Lopen", quicker: "Lopen is sneller", transit: "Actuele OV-routes", apple: "Apple Kaarten",
    via: "richting", to: "min lopen naar", leave: "Instappen", exit: "Uitstappen", lastWalk: "min lopen tot de ingang",
    planned: "Geplande tijden van Qbuzz. Meer verbindingen vind je in de kaartenapp.",
    noBus: "Geen geschikte directe bus gevonden. Bekijk hieronder andere verbindingen.",
    stop: "Loop naar de bushalte", last: "Laatst bekeken ticket", hide: "Verbergen", approx: "ca.",
  },
  en: {
    label: "Bus or walk", close: "Close", gps: "Use my location", manual: "Or choose where to start",
    help: "Your location stays on your phone. You can also enter a starting address in your maps app.",
    denied: "No accurate location. Choose a place or enter a starting address in your maps app.",
    loading: "Finding a route…", outside: "No local route available here. Try the maps below.",
    walk: "Walk", quicker: "Walking is faster", transit: "Current public transport routes", apple: "Apple Maps",
    via: "towards", to: "min walk to", leave: "Board", exit: "Get off", lastWalk: "min walk to the entrance",
    planned: "Scheduled Qbuzz times. Check your maps app for more connections.",
    noBus: "No suitable direct bus found. Check other connections below.",
    stop: "Walk to the bus stop", last: "Last ticket viewed", hide: "Hide", approx: "about",
  },
  de: {
    label: "Bus oder zu Fuß", close: "Schließen", gps: "Standort verwenden", manual: "Oder Startpunkt wählen",
    help: "Dein Standort bleibt auf deinem Gerät. In der Karten-App kannst du auch eine Startadresse angeben.",
    denied: "Kein genauer Standort. Wähle einen Ort oder gib die Startadresse in der Karten-App ein.",
    loading: "Route wird gesucht…", outside: "Keine lokale Route verfügbar. Nutze eine der Karten unten.",
    walk: "Zu Fuß", quicker: "Zu Fuß geht es schneller", transit: "Aktuelle Bus- und Bahnverbindungen", apple: "Apple Karten",
    via: "Richtung", to: "Min. zu Fuß bis", leave: "Einsteigen", exit: "Aussteigen", lastWalk: "Min. zu Fuß zum Eingang",
    planned: "Fahrplan von Qbuzz. Weitere Verbindungen findest du in der Karten-App.",
    noBus: "Kein passender direkter Bus gefunden. Prüfe unten weitere Verbindungen.",
    stop: "Fußweg zur Haltestelle", last: "Zuletzt angesehenes Ticket", hide: "Ausblenden", approx: "ca.",
  },
};

let cache: Promise<Timetable[]> | undefined;
function timetable() {
  if (cache) return cache;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  return cache = fetch("/routing/leiden-bus.json", { signal: controller.signal })
    .then((r) => r.ok ? r.json() : Promise.reject())
    .catch(() => { cache = undefined; return []; })
    .finally(() => clearTimeout(timer));
}

function Maps({ to, landmark, transit = false, label }: { to: GeoPoint; landmark: string; transit?: boolean; label: string }) {
  const t = copy[useLocale() as Locale];
  return (
    <div role="group" aria-label={label} className={styles.maps}>
      {(["google", "apple"] as const).map((provider) => {
        const name = provider === "google" ? "Google Maps" : t.apple;
        return (
          <a key={provider} aria-label={label + " · " + name}
            target="_blank" rel="noopener noreferrer"
            href={journeyUrl(to, provider, transit ? "transit" : "walking", landmark)}>
            {name} <ArrowUpRight size={15} aria-hidden />
          </a>
        );
      })}
    </div>
  );
}

function JourneyDialog({ id, close }: { id: string; close: () => void }) {
  const t = copy[useLocale() as Locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const ticket = entrances[id];
  const [landmark, select] = useState("");
  const [origin, setOrigin] = useState<GeoPoint>();
  const [result, setResult] = useState<VisitJourney>();
  const [status, message] = useState<"denied" | "loading" | "outside">();
  const request = useRef(0);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => { node.close(); };
  }, []);

  useEffect(() => {
    if (!origin) return;
    let active = true;
    let cleanup: (() => void) | undefined;
    Promise.all([loadWalkingNetwork(), timetable()]).then(([graph, frames]) => {
      if (!active) return;
      const calculate = () => {
        if (document.hidden) return;
        const trip = visitJourney(origin, ticket.coords, graph, frames, new Date());
        message(trip ? undefined : "outside");
        setResult(trip ?? undefined);
      };
      calculate();
      const timer = setInterval(calculate, 30000);
      document.addEventListener("visibilitychange", calculate);
      cleanup = () => {
        clearInterval(timer);
        document.removeEventListener("visibilitychange", calculate);
      };
    }).catch(() => { if (active) message("outside"); });
    return () => { active = false; cleanup?.(); };
  }, [origin, ticket]);

  function choose(key: string) {
    request.current++;
    setResult(undefined);
    select(key);
    setOrigin(entrances[key]?.coords);
    message(key ? "loading" : undefined);
  }
  function locate() {
    choose("");
    message("loading");
    const number = request.current;
    const unavailable = () => { if (number === request.current) message("denied"); };
    try {
      if (!navigator.geolocation) return unavailable();
      navigator.geolocation.getCurrentPosition(({ coords, timestamp }) => {
        if (number !== request.current) return;
        const point = { lat: coords.latitude, lng: coords.longitude };
        if (coords.accuracy > 100 || !isFreshFix({ ...point, accuracy: coords.accuracy, timestamp })) return unavailable();
        setOrigin(point);
      }, unavailable, { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 });
    } catch { unavailable(); }
  }

  const bus = result?.bus;
  const faster = bus && bus.total > result.walk;
  return (
    <dialog ref={dialog} onClose={(e) => { if (!e.currentTarget.open) close(); }}
      aria-label={t.label + " · " + ticket.name} className={styles.dialog}>
      <header className={styles.header}>
        <div><strong>{ticket.name}</strong><small>{ticket.address}</small></div>
        <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()}><X size={21} /></button>
      </header>
      <div className={styles.content}>
        <button className={styles.gps} type="button" onClick={locate}><LocateFixed size={19} />{t.gps}</button>
        <select value={landmark} aria-label={t.manual} onChange={(e) => choose(e.target.value)}>
          <option value="">{t.manual}</option>
          {Object.entries(entrances).filter(([key]) => key !== id).map(([key, place]) => (
            <option key={key} value={key}>{place.name}</option>
          ))}
        </select>
        <div role="status">{status ? t[status] : result ? (
          <strong><Footprints size={17} />{faster ? t.quicker : t.walk} · {t.approx} {result.walk} min</strong>
        ) : t.help}</div>
        {bus ? (
          <div className={styles.trip}>
            <strong><BusFront size={18} /> Bus {bus.line} · {t.approx} {bus.total} min</strong>
            <div>{bus.before} {t.to} <b>{bus.board.name}</b></div>
            <div>{timeLabel(bus.leaves)} · {t.leave} {t.via} {bus.direction}</div>
            <div>{timeLabel(bus.arrives)} · {t.exit} · <b>{bus.exit.name}</b></div>
            <div>{bus.after} {t.lastWalk}</div>
            <LiveDeparture trip={bus} />
            <details><summary>{t.stop}</summary>
              <Maps to={bus.board.coords} landmark={landmark} label={t.stop} />
            </details>
            <small>{t.planned}</small>
          </div>
        ) : result && <small>{t.noBus}</small>}
        <strong><BusFront size={18} /> {t.transit}</strong>
        <Maps to={ticket.coords} landmark={landmark} label={t.transit} transit />
        <strong><Footprints size={18} /> {t.walk}</strong>
        <Maps to={ticket.coords} landmark={landmark} label={t.walk} />
        {result && <small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> · Qbuzz / NDOV</small>}
      </div>
    </dialog>
  );
}

export function JourneyPlanner({ id }: { id: string }) {
  const [open, show] = useState(false);
  const t = copy[useLocale() as Locale];
  if (!Object.hasOwn(entrances, id)) return null;
  return (
    <>
      <button type="button" className={styles.trigger} aria-haspopup="dialog"
        aria-label={t.label + " · " + entrances[id].name} onClick={() => show(true)}>
        <BusFront size={18} aria-hidden />{t.label}
      </button>
      {open && <JourneyDialog key={id} id={id} close={() => show(false)} />}
    </>
  );
}

// Scope the last destination to this tab and account, never store GPS or payment details.
const storage = "cws:last-ticket";
function remember(id: string, owner = "") {
  try {
    if (id) sessionStorage.setItem(storage, JSON.stringify({ id, owner }));
    else sessionStorage.removeItem(storage);
    window.dispatchEvent(new Event(storage));
  } catch { /* The route is still available on the ticket itself. */ }
}
function read(owner: string): string | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storage) ?? "null");
    return saved?.owner === owner && typeof saved.id === "string" ? saved.id : null;
  } catch { return null; }
}
function subscribe(change: () => void) {
  window.addEventListener(storage, change);
  return () => window.removeEventListener(storage, change);
}
export function BookingLink({ place, ...props }: ComponentProps<"a"> & { place: string }) {
  const { user, isLoading } = useAuth();
  return <a {...props} onClick={() => { if (!isLoading) remember(place, user?.id); }} />;
}
export function LastTicketRoute() {
  const { user, isLoading } = useAuth();
  const id = useSyncExternalStore(subscribe, () => isLoading ? null : read(user?.id ?? ""), () => null);
  const t = copy[useLocale() as Locale];
  if (!id || !Object.hasOwn(entrances, id)) return null;
  return (
    <aside className={styles.recent}>
      <div><small>{t.last}</small><strong><MapPin size={16} />{entrances[id].name}</strong></div>
      <JourneyPlanner id={id} />
      <button type="button" aria-label={t.hide} onClick={() => remember("")}><X size={18} /></button>
    </aside>
  );
}
