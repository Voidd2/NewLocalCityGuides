"use client";

import { useLocale } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps } from "react";
import { ArrowUpRight, BusFront, Clock3, Footprints, LocateFixed, MapPin, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { isFreshFix, oneTimePosition } from "@/lib/guide-navigation";
import { useAuth } from "@/lib/auth-context";
import { loadWalkingNetwork } from "@/lib/use-walking-network";
import type { GeoPoint } from "@/lib/route-engine";
import { entrances, journeyUrl, nsJourneyUrl, nsStartingPoints, sameEntrance, visitJourney, timeLabel, type BusTrip, type Timetable, type VisitJourney } from "@/lib/visit-journey";
import { watchDepartures } from "@/lib/live-departure";
import styles from "./JourneyPlanner.module.css";

const copy = {
  nl: {
    label: "Bus of lopen", close: "Sluiten", gps: "Gebruik mijn locatie", manual: "Of kies je vertrekpunt",
    help: "Je gps-locatie blijft op je telefoon.",
    denied: "Geen nauwkeurige locatie. Kies een plek of vul bij NS je vertrekadres in.",
    loading: "Route zoeken…", outside: "Buiten het wandelgebied. Kies bij NS je vertrekpunt.",
    walk: "Lopen", walkLink: "Looproute openen", quicker: "Lopen is sneller", transit: "OV in je kaartenapp", apple: "Apple Kaarten",
    via: "richting", to: "min lopen naar", leave: "Instappen", exit: "Uitstappen", lastWalk: "min lopen tot de ingang",
    planned: "Geplande tijden van Qbuzz.",
    checking: "Vertrek controleren…", missing: "Controleer je vertrektijd bij NS.",
    cancelled: "Een bus valt uit. We tonen de overige opties.", skipped: "Een bus slaat je halte over. We tonen de overige opties.",
    timing: "We hebben de route aangepast omdat de vertrektijd is veranderd.",
    expected: "Verwacht vertrek", updated: "Bijgewerkt", scheduled: "Gepland vertrek",
    error: "De route kon niet worden geladen.", retry: "Opnieuw proberen",
    offline: "De busdienstregeling kon niet worden geladen.", refresh: "Vernieuw je locatie om vanaf hier te plannen.",
    noBus: "Bekijk bij NS ook routes met overstap en latere ritten.",
    overnight: "Tussen 00.00 en 04.00 uur vind je de bustijden bij NS.",
    noSchedule: "Bekijk de actuele dienstregeling bij NS.",
    ns: "NS Reisplanner", times: "Bekijk tijden bij NS", from: "Vertrektijden vanaf",
    other: "Ander vertrekpunt bij NS", useLocation: "Mijn locatie kiezen bij NS",
    locationHelp: "Tik bij NS op ‘Van’ en kies ‘Huidige locatie’.",
    viaStation: "Via Leiden Centraal? Neem de uitgang aan de LUMC-zijde en volg de borden naar Naturalis.",
    stop: "Loop naar de bushalte", onward: "Van de uitstaphalte naar de ingang", last: "Laatst bekeken ticket", hide: "Verbergen", approx: "ca.",
  },
  en: {
    label: "Bus or walk", close: "Close", gps: "Use my location", manual: "Or choose where to start",
    help: "Your GPS location stays on your phone.",
    denied: "No accurate location. Choose a place or enter your starting address on NS.",
    loading: "Finding a route…", outside: "Outside the walking area. Choose your starting point on NS.",
    walk: "Walk", walkLink: "Open walking directions", quicker: "Walking is faster", transit: "Public transport in your maps app", apple: "Apple Maps",
    via: "towards", to: "min walk to", leave: "Board", exit: "Get off", lastWalk: "min walk to the entrance",
    planned: "Scheduled Qbuzz times.",
    checking: "Checking departure…", missing: "Check your departure time on NS.",
    cancelled: "A cancelled bus has been excluded.", skipped: "A bus skipping your stop has been excluded.",
    timing: "A bus is no longer suitable because its departure time changed.",
    expected: "Expected departure", updated: "Updated", scheduled: "Scheduled departure",
    error: "The route could not be loaded.", retry: "Try again",
    offline: "The bus timetable could not be loaded.", refresh: "Update your location to plan from here.",
    noBus: "Check NS for later departures and routes with transfers.",
    overnight: "For buses between midnight and 4 am, check the NS planner.",
    noSchedule: "Check NS for the current timetable.",
    ns: "NS Journey Planner", times: "Check times on NS", from: "See departures from",
    other: "Other starting point on NS", useLocation: "Choose my location on NS",
    locationHelp: "On NS, tap ‘From’ and select your current location.",
    viaStation: "Going via Leiden Centraal? Take the LUMC exit and follow the signs to Naturalis.",
    stop: "Walk to the bus stop", onward: "Walk from your last stop to the entrance", last: "Last ticket viewed", hide: "Hide", approx: "about",
  },
  de: {
    label: "Bus oder zu Fuß", close: "Schließen", gps: "Standort verwenden", manual: "Oder Startpunkt wählen",
    help: "Dein GPS-Standort bleibt auf deinem Gerät.",
    denied: "Kein genauer Standort. Wähle einen Ort oder gib die Startadresse bei NS ein.",
    loading: "Route wird gesucht…", outside: "Außerhalb des Wandergebiets. Wähle deinen Startpunkt bei NS.",
    walk: "Zu Fuß", walkLink: "Fußweg anzeigen", quicker: "Zu Fuß geht es schneller", transit: "ÖPNV in deiner Karten-App", apple: "Apple Karten",
    via: "Richtung", to: "Min. zu Fuß bis", leave: "Einsteigen", exit: "Aussteigen", lastWalk: "Min. zu Fuß zum Eingang",
    planned: "Fahrplan von Qbuzz.",
    checking: "Abfahrt wird geprüft…", missing: "Prüfe deine Abfahrtszeit bei NS.",
    cancelled: "Eine ausgefallene Fahrt wurde ausgeschlossen.", skipped: "Eine Fahrt ohne Halt an deiner Haltestelle wurde ausgeschlossen.",
    timing: "Eine Verbindung entfällt wegen einer geänderten Abfahrtszeit.",
    expected: "Erwartete Abfahrt", updated: "Stand", scheduled: "Geplante Abfahrt",
    error: "Die Route konnte nicht geladen werden.", retry: "Erneut versuchen",
    offline: "Der Busfahrplan konnte nicht geladen werden.", refresh: "Aktualisiere deinen Standort, um von hier aus zu planen.",
    noBus: "Bei NS findest du auch spätere Fahrten und Verbindungen mit Umstieg.",
    overnight: "Die Buszeiten zwischen 0 und 4 Uhr findest du bei NS.",
    noSchedule: "Den aktuellen Fahrplan findest du bei NS.",
    ns: "NS-Reiseplaner auf Englisch", times: "Abfahrten bei NS", from: "Abfahrten ab",
    other: "Anderer Startpunkt bei NS", useLocation: "Standort bei NS wählen",
    locationHelp: "Tippe bei NS auf „From“ und wähle deinen aktuellen Standort.",
    viaStation: "Über Leiden Centraal? Nimm den Ausgang LUMC und folge den Schildern zu Naturalis.",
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

function NSPlanner({ id, landmark, origin, note }: { id: string; landmark: string; origin?: GeoPoint; note?: string }) {
  const locale = useLocale() as Locale;
  const t = copy[locale];
  const ticket = entrances[id];
  const external = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <section className={styles.ns} aria-label={t.ns}>
      <div className={styles.nsHeading}><Clock3 size={16} aria-hidden />{t.ns}</div>
      {landmark ? <>
        <strong>{entrances[landmark].name} → {ticket.name}</strong>
        {note && <p>{note}</p>}
        <a {...external} href={nsJourneyUrl(id, landmark, locale)} className={styles.nsButton}>
          {t.times}<ArrowUpRight size={17} aria-hidden />
        </a>
      </> : <>
        {origin && <>
          <a {...external} href={nsJourneyUrl(id, "", locale)} className={styles.nsButton}>
            {t.useLocation}<ArrowUpRight size={17} aria-hidden />
          </a>
          <p>{t.locationHelp}</p>
        </>}
        <strong>{t.from}</strong>
        <div className={styles.nsStarts}>
          {nsStartingPoints(id, origin).map(key =>
            <a key={key} {...external} href={nsJourneyUrl(id, key, locale)}>
              {entrances[key].name}<ArrowUpRight size={16} aria-hidden />
            </a>
          )}
        </div>
        {!origin && <a {...external} href={nsJourneyUrl(id, "", locale)} className={styles.nsOther}>
          {t.other}<ArrowUpRight size={15} aria-hidden />
        </a>}
      </>}
    </section>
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
  const reason = result?.skippedSearch;
  const nsNote = !result || result.checking || bus || result.offline || reason === "shortWalk"
    ? undefined : reason ? t[reason] : t.noBus;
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
          {Object.entries(entrances).filter(([key]) => !sameEntrance(key, id)).map(([key, place]) => (
            <option key={key} value={key}>{place.name}</option>
          ))}
        </select>
        <div role="status">{status ? t[status] : result ? (
          <strong><Footprints size={17} />{faster ? t.quicker : t.walk} · {t.approx} {result.walk} min</strong>
        ) : t.help}</div>
        <NSPlanner id={id} landmark={landmark} origin={origin} note={nsNote} />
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
        ) : null}
        {id === "L029" && (landmark === "L001" || landmark === "station" || bus?.exit.name.includes("Leiden Centraal")) &&
          <small>{t.viaStation}</small>}
        <strong><Footprints size={18} aria-hidden /> {t.walkLink}</strong>
        <Maps to={ticket.coords} landmark={landmark} label={t.walk} />
        <details className={styles.otherMaps}>
          <summary><BusFront size={18} aria-hidden /> {t.transit}</summary>
          <Maps to={ticket.coords} landmark={landmark} label={t.transit} transit />
        </details>
        {result && <small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> · Qbuzz / NDOV</small>}
      </div>
    </dialog>
  );
}

export function JourneyPlanner({ id, secondary = false }: { id: string; secondary?: boolean }) {
  const [open, show] = useState(false);
  const t = copy[useLocale() as Locale];
  if (!Object.hasOwn(entrances, id)) return null;
  return (
    <>
      <button type="button" className={secondary ? styles.secondary : styles.trigger} aria-haspopup="dialog"
        aria-label={t.label + " · " + entrances[id].name} onClick={() => show(true)}>
        <BusFront size={secondary ? 16 : 18} aria-hidden />{t.label}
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
