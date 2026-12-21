"use client";

import { useLocale } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps } from "react";
import { ArrowUpRight, BusFront, Footprints, LocateFixed, MapPin, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { isFreshFix, oneTimePosition } from "@/lib/guide-navigation";
import { useAuth } from "@/lib/auth-context";
import { loadWalkingNetwork } from "@/lib/use-walking-network";
import type { GeoPoint } from "@/lib/route-engine";
import { entrances, journeyUrl, visitJourney, timeLabel, type BusTrip, type Timetable, type VisitJourney } from "@/lib/visit-journey";
import { watchDepartures } from "@/lib/live-departure";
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
    checking: "Vertrek controleren…", missing: "Geen actuele vertrektijd. Controleer je reis in de kaartenapp.",
    cancelled: "Een bus valt uit. We tonen de overige opties.", skipped: "Een bus slaat je halte over. We tonen de overige opties.",
    timing: "We hebben de route aangepast omdat de vertrektijd is veranderd.",
    expected: "Verwacht vertrek", updated: "Bijgewerkt", scheduled: "Gepland vertrek",
    error: "De route kon niet worden geladen.", retry: "Opnieuw proberen",
    offline: "De busdienstregeling kon niet worden geladen.", refresh: "Vernieuw je locatie om vanaf hier te plannen.",
    noBus: "Geen geschikte directe bus gevonden. Bekijk hieronder andere verbindingen.",
    stop: "Loop naar de bushalte", onward: "Van de uitstaphalte naar de ingang", last: "Laatst bekeken ticket", hide: "Verbergen", approx: "ca.",
  },
  en: {
    label: "Bus or walk", close: "Close", gps: "Use my location", manual: "Or choose where to start",
    help: "Your location stays on your phone. You can also enter a starting address in your maps app.",
    denied: "No accurate location. Choose a place or enter a starting address in your maps app.",
    loading: "Finding a route…", outside: "No local route available here. Try the maps below.",
    walk: "Walk", quicker: "Walking is faster", transit: "Current public transport routes", apple: "Apple Maps",
    via: "towards", to: "min walk to", leave: "Board", exit: "Get off", lastWalk: "min walk to the entrance",
    planned: "Scheduled Qbuzz times. Check your maps app for more connections.",
    checking: "Checking departure…", missing: "No live departure time. Check your trip in your maps app.",
    cancelled: "A cancelled bus has been excluded.", skipped: "A bus skipping your stop has been excluded.",
    timing: "A bus is no longer suitable because its departure time changed.",
    expected: "Expected departure", updated: "Updated", scheduled: "Scheduled departure",
    error: "The route could not be loaded.", retry: "Try again",
    offline: "The bus timetable could not be loaded.", refresh: "Update your location to plan from here.",
    noBus: "No suitable direct bus found. Check other connections below.",
    stop: "Walk to the bus stop", onward: "Walk from your last stop to the entrance", last: "Last ticket viewed", hide: "Hide", approx: "about",
  },
  de: {
    label: "Bus oder zu Fuß", close: "Schließen", gps: "Standort verwenden", manual: "Oder Startpunkt wählen",
    help: "Dein Standort bleibt auf deinem Gerät. In der Karten-App kannst du auch eine Startadresse angeben.",
    denied: "Kein genauer Standort. Wähle einen Ort oder gib die Startadresse in der Karten-App ein.",
    loading: "Route wird gesucht…", outside: "Keine lokale Route verfügbar. Nutze eine der Karten unten.",
    walk: "Zu Fuß", quicker: "Zu Fuß geht es schneller", transit: "Aktuelle Bus- und Bahnverbindungen", apple: "Apple Karten",
    via: "Richtung", to: "Min. zu Fuß bis", leave: "Einsteigen", exit: "Aussteigen", lastWalk: "Min. zu Fuß zum Eingang",
    planned: "Fahrplan von Qbuzz. Weitere Verbindungen findest du in der Karten-App.",
    checking: "Abfahrt wird geprüft…", missing: "Keine aktuelle Abfahrtszeit. Prüfe die Fahrt in deiner Karten-App.",
    cancelled: "Eine ausgefallene Fahrt wurde ausgeschlossen.", skipped: "Eine Fahrt ohne Halt an deiner Haltestelle wurde ausgeschlossen.",
    timing: "Eine Verbindung entfällt wegen einer geänderten Abfahrtszeit.",
    expected: "Erwartete Abfahrt", updated: "Stand", scheduled: "Geplante Abfahrt",
    error: "Die Route konnte nicht geladen werden.", retry: "Erneut versuchen",
    offline: "Der Busfahrplan konnte nicht geladen werden.", refresh: "Aktualisiere deinen Standort, um von hier aus zu planen.",
    noBus: "Kein passender direkter Bus gefunden. Prüfe unten weitere Verbindungen.",
    stop: "Fußweg zur Haltestelle", onward: "Vom Ausstieg zum Eingang", last: "Zuletzt angesehenes Ticket", hide: "Ausblenden", approx: "ca.",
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

function Maps({ to, landmark, transit = false, label }: { to: GeoPoint; landmark: string | BusTrip["exit"]; transit?: boolean; label: string }) {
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
  const [origin, setOrigin] = useState<GeoPoint & { timestamp?: number }>();
  const [result, setResult] = useState<VisitJourney & { checking: boolean; offline: boolean }>();
  const [status, message] = useState<"denied" | "loading" | "outside" | "error" | "refresh">();
  const [attempt, retry] = useState(0);
  const request = useRef<AbortController | null>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => { request.current?.abort(); node.close(); };
  }, []);

  useEffect(() => {
    if (!origin) return;
    let active = true;
    let cleanup: (() => void) | undefined;
    Promise.all([loadWalkingNetwork(), timetable()]).then(([graph, frames]) => {
      if (!active) return;
      cleanup = watchDepartures(feed => {
        const trip = visitJourney(origin, ticket.coords, graph, frames, new Date(), feed);
        message(trip ? undefined : "outside");
        const needsBus = !!(trip?.bus || trip?.disruption);
        setResult(trip ? { ...trip, checking: needsBus && feed === undefined, offline: !frames.length } : undefined);
        return needsBus;
      });
    }).catch(() => { if (active) message("error"); });
    // A one-time GPS reading may be several streets away after returning from
    // another app. Ask before locating again. A chosen landmark stays fixed.
    function resume() {
      if (document.hidden || !origin?.timestamp || Date.now() - origin.timestamp < 120_000) return;
      active = false;
      cleanup?.();
      setOrigin(undefined);
      setResult(undefined);
      message("refresh");
    }
    document.addEventListener("visibilitychange", resume);
    return () => {
      active = false;
      cleanup?.();
      document.removeEventListener("visibilitychange", resume);
    };
  }, [origin, ticket, attempt]);

  function reload() {
    if (!landmark) return locate();
    message("loading");
    setResult(undefined);
    retry(n => n + 1);
  }

  function choose(key: string) {
    request.current?.abort();
    setResult(undefined);
    select(key);
    setOrigin(entrances[key]?.coords);
    message(key ? "loading" : undefined);
  }
  async function locate() {
    choose("");
    message("loading");
    const controller = new AbortController();
    request.current = controller;
    const position = await oneTimePosition(() => navigator.geolocation, controller.signal);
    if (controller.signal.aborted) return;
    if (!position) return message("denied");
    const { coords, timestamp } = position;
    const point = { lat: coords.latitude, lng: coords.longitude };
    if (coords.accuracy > 100 || !isFreshFix({ ...point, accuracy: coords.accuracy, timestamp })) return message("denied");
    setOrigin({ ...point, timestamp });
  }

  const bus = result?.checking ? undefined : result?.bus;
  const faster = bus && result && bus.total > result.walk;
  const forecast = bus?.forecast;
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
        {result?.disruption && <small role="status">{t[result.disruption]}</small>}
        {status === "error" || result?.offline ? <>
          {result?.offline && <small role="status">{t.offline}</small>}
          <button type="button" className={styles.trigger} onClick={reload}>{t.retry}</button>
        </> : result?.checking ? <small role="status">{t.checking}</small> : bus ? (
          <div className={styles.trip}>
            <strong><BusFront size={18} /> Bus {bus.line} · {t.approx} {bus.total} min</strong>
            <div>{bus.before} {t.to} <b>{bus.board.name}</b></div>
            <div>{forecast?.expected ?? timeLabel(bus.leaves)} · {forecast ? t.expected : t.leave} {t.via} {bus.direction}</div>
            <div>{forecast && t.approx + " "}{timeLabel(bus.arrives)} · {t.exit} · <b>{bus.exit.name}</b></div>
            <div>{bus.after} {t.lastWalk}</div>
            <div role="status" className="rounded-xl bg-white px-3 py-2">
              {forecast ? <small>{t.scheduled} {timeLabel(bus.leaves)} · {t.updated} {forecast.updated} · OVapi</small> : t.missing}
            </div>
            <details><summary>{t.stop}</summary>
              <Maps to={bus.board.coords} landmark={landmark} label={t.stop} />
            </details>
            <details><summary>{t.onward}</summary>
              <Maps to={ticket.coords} landmark={bus.exit} label={t.onward} />
            </details>
            {!forecast && <small>{t.planned}</small>}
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
