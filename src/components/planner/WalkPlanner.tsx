"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowLeft,
  LocateFixed,
  Clock3,
  Route,
  MapPin,
  RotateCcw,
  Fish,
  Heart,
  Pause,
  Check,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { publicEntities } from "@/data/public-entities";
import { discoverPlaces } from "@/lib/discovery";
import { localSpots } from "@/data/local-spots";
import { getRoutePlaceById, routePlaces } from "@/lib/route-places";
import { planWalk, interests, fishStopOpen, type Interest } from "@/lib/walk-planner";
import { useWalkingNetwork } from "@/lib/use-walking-network";
import { useGeolocation } from "@/lib/use-geolocation";
import { nearbyCandidate, MAX_GUIDE_ACCURACY } from "@/lib/guide-navigation";
import { guideCopy } from "@/components/location/guide-copy";
import type { GeoPoint } from "@/lib/route-engine";
import { saveRoute } from "@/lib/saved-routes";
import { useAuth } from "@/lib/auth-context";
import { GuideMap } from "@/components/routes/GuideMap";
import { Directions, gpsCopy } from "@/components/map/Directions";
import { TicketPanel, TicketLink } from "@/components/activiteiten/Tickets";
import { useFavourites } from "@/components/ontdek/PlaceCard";
import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { sampleLink, sampleWalk } from "@/lib/sample-walk";
import { plannerCopy } from "./copy";
import css from "./plan.module.css";

const storageKey = "cws:walk:leiden:v1";
type Walk = { ids: string[]; loop: boolean; step: number; key: string };
function readWalk(): Walk | null {
  try {
    const w = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (
      w &&
      Array.isArray(w.ids) &&
      w.ids.length >= 2 &&
      w.ids.length <= 17 &&
      w.ids.every((id: unknown) => typeof id === "string" && getRoutePlaceById(id)?.coords) &&
      Number.isInteger(w.step) &&
      w.step >= 0 &&
      typeof w.loop === "boolean" &&
      w.step < w.ids.length + Number(w.loop) &&
      typeof w.key === "string" &&
      w.key.length <= 48
    )
      return w;
  } catch {}
  return null;
}
function useCurrentTime() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const update = () => setNow(new Date());
    const frame = requestAnimationFrame(update);
    const timer = setInterval(update, 60000);
    window.addEventListener("pageshow", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return now;
}

function GpsStatus({ gps, locale }: { gps: ReturnType<typeof useGeolocation>; locale: Locale }) {
  const t = useTranslations("walker");
  const message =
    gps.status === "requesting"
      ? gps.errorCode
        ? gpsCopy[locale].retry
        : t("locating")
      : gps.status === "denied"
        ? t("gpsDenied")
        : ["error", "unavailable"].includes(gps.status)
          ? t("gpsUnavailable")
          : gps.position && gps.position.accuracy > MAX_GUIDE_ACCURACY
            ? gpsCopy[locale].imprecise
            : "";
  return message ? (
    <p role="status" className={css.notice}>
      {message}
    </p>
  ) : null;
}

export function WalkPlanner({ initial }: { initial: string }) {
  const [walk, setWalk] = useState<Walk | null>(null);
  const [walking, setWalking] = useState(false);
  const [lost, setLost] = useState(false);
  const locale = useLocale() as Locale;
  const t = plannerCopy[locale];
  useEffect(() => {
    const frame = requestAnimationFrame(() => setWalk(readWalk()));
    return () => cancelAnimationFrame(frame);
  }, []);
  function move(next: Walk | null) {
    setWalk(next);
    setWalking(true);
    try {
      if (next) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
    } catch {
      setLost(true);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  return (
    <div className={"walk-wrap " + css.wrap}>
      {lost && <p role="status">{t.lost}</p>}
      {walking ? (
        walk ? (
          <Walker walk={walk} onPause={() => setWalking(false)} onMove={move} />
        ) : (
          <div className={css.finished}>
            <Check />
            <h1>{t.done}</h1>
            <button className="walk-button" onClick={() => setWalking(false)}>
              {t.newWalk}
              <ArrowRight size={18} />
            </button>
            <NewsletterSignup source="routes" variant="wide" />
          </div>
        )
      ) : (
        <>
          <header className={css.header}>
            <div>
              <div className="walk-label">
                <MapPin size={16} />
                Leiden
              </div>
              <h1>{t.title}</h1>
              <p>{t.intro}</p>
            </div>
            {walk && (
              <button className={css.resume} onClick={() => move(walk)}>
                <span>
                  {t.resume}
                  <small>{getRoutePlaceById(walk.ids[walk.step] ?? walk.ids[0])?.name}</small>
                </span>
                <ArrowRight size={19} />
              </button>
            )}
          </header>
          <Editor initial={initial} startWalk={move} />
        </>
      )}
    </div>
  );
}

function Editor({ initial, startWalk }: { initial: string; startWalk: (walk: Walk) => void }) {
  const locale = useLocale() as Locale;
  const t = plannerCopy[locale];
  const { hasPaid } = useAuth();
  const router = useRouter();
  const { graph, reload } = useWalkingNetwork();
  const gps = useGeolocation();
  const now = useCurrentTime();
  const [choice, setStart] = useState<GeoPoint | string>(initial);
  const starts = useMemo(
    () =>
      discoverPlaces(locale, now ?? new Date(0))
        .filter((p) => p.coords)
        .sort((a, b) => a.name.localeCompare(b.name, "nl")),
    [now, locale],
  );
  const start =
    typeof choice !== "string" || starts.some((p) => p.id === choice)
      ? choice
      : (publicEntities.find((p) => p.sourceKind === "location" && p.spotId === choice)?.sourceId ?? "L023");
  const [minutes, setMinutes] = useState(60);
  const [interest, setInterest] = useState<Interest>("highlights");
  const [loop, setLoop] = useState(true);
  const [fish, setFish] = useState<string>();
  const [selected, select] = useState<string | null>(null);
  const [personal, setPersonal] = useState(true);
  const [fixTime, setFixTime] = useState("");
  const favourites = [...useFavourites()].filter((id) => id.startsWith("L")).join(",");
  const { position, disableLocation } = gps;
  useEffect(() => {
    if (!position || position.accuracy > MAX_GUIDE_ACCURACY) return;
    const frame = requestAnimationFrame(() => {
      setFixTime(new Date(position.timestamp).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }));
      setStart({ lat: position.lat, lng: position.lng });
      setFish(undefined);
      select(null);
      disableLocation();
    });
    return () => cancelAnimationFrame(frame);
  }, [position, disableLocation, locale]);

  const result = useMemo(() => {
    if (!graph || !now) return null;
    const options = {
      start,
      minutes,
      interest,
      loop,
      now,
      favourites: personal && favourites ? favourites.split(",") : [],
      fish: false,
    };
    const route = planWalk(graph, options);
    return fish && fish === route?.offer?.id ? planWalk(graph, { ...options, fish: true }) : route;
  }, [graph, now, start, minutes, interest, loop, personal, favourites, fish]);
  const places = useMemo(() => routePlaces(result?.ids ?? [], locale), [result, locale]);
  const offer = result?.offer;
  const spot = localSpots.find((s) => s.id === offer?.id);
  const first = places[0];
  const present = typeof start !== "string";
  const picked = places.find((p) => p.id === selected);
  const isPending = gps.enabled;
  const metric = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  function save() {
    const saved = saveRoute("Leiden · " + first.name, result!.ids, { isLoop: loop });
    router.push("/my-routes/" + saved.id);
  }
  return (
    <div className={css.grid}>
      <div>
        <section className={css.controls} onChange={() => select(null)}>
          <div>
            <label htmlFor="plan-start" className={css.label}>
              {t.from}
            </label>
            <div className={css.start}>
              <MapPin size={18} />
              <select
                id="plan-start"
                value={present ? "here" : start}
                onChange={(e) => {
                  disableLocation();
                  setStart(e.target.value);
                  setFish(undefined);
                }}
              >
                {present && (
                  <option value="here" disabled>
                    {t.here} · {fixTime}
                  </option>
                )}
                {starts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className={css.gps}
              onClick={
                isPending
                  ? disableLocation
                  : () => {
                      if (present) setStart(first?.id ?? "L023");
                      gps.requestLocation();
                    }
              }
            >
              <LocateFixed size={18} />
              {isPending ? guideCopy[locale].stopGps : t.locate}
            </button>
            <GpsStatus gps={gps} locale={locale} />
          </div>
          <fieldset>
            <legend>{t.time}</legend>
            <div className={css.options}>
              {[30, 60, 90, 120].map((n) => (
                <button
                  type="button"
                  key={n}
                  aria-pressed={minutes === n}
                  onClick={() => {
                    setMinutes(n);
                    select(null);
                  }}
                >
                  {n} {t.minutes}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t.theme}</legend>
            <div className={css.options}>
              {(Object.keys(interests) as Interest[]).map((k) => (
                <button
                  type="button"
                  key={k}
                  aria-pressed={interest === k}
                  onClick={() => {
                    setInterest(k);
                    select(null);
                  }}
                >
                  {t[k]}
                </button>
              ))}
            </div>
          </fieldset>
          <div className={css.checks}>
            <label>
              <RotateCcw size={17} />
              {t.loop}
              <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} />
            </label>
            {favourites && (
              <label>
                <Heart size={17} />
                {t.personal}
                <input type="checkbox" checked={personal} onChange={(e) => setPersonal(e.target.checked)} />
              </label>
            )}
          </div>
        </section>
      </div>
      {!graph || !result ? (
        <div role="status" className={css.wait}>
          {graph === null ? (
            <>
              <p>{t.loadError}</p>
              <button className="walk-button" onClick={reload}>
                {t.retry}
              </button>
            </>
          ) : graph && now ? (
            t.outside
          ) : (
            t.loading
          )}
        </div>
      ) : (
        <section className={css.output}>
          <div className={css.summary} id="route-preview">
            <div aria-live="polite">
              <h2>{first.name}</h2>
              <div className={css.metrics}>
                <span>
                  <Clock3 size={16} /> {result.duration} {t.minutes}
                </span>
                <span>
                  <Route size={16} /> {metric.format(result.meters / 1000)} km
                </span>
                <span>
                  <MapPin size={16} /> {places.length} {t.stops}
                </span>
              </div>
              {present && result.approach >= 20 && (
                <p>
                  {t.fromHere} · {Math.round(result.approach)} m
                </p>
              )}
            </div>
            {first.image && <Image alt="" src={first.image} width={176} height={176} className={css.cover} />}
          </div>
          {result.duration - (fish === offer?.id ? result.extraMinutes : 0) > minutes && (
            <p className={css.notice}>{t.over}</p>
          )}
          {isPending && (
            <button className={css.gps} type="button" onClick={disableLocation}>
              {guideCopy[locale].stopGps}
            </button>
          )}
          <div className={css.action}>
            <button
              className="walk-button"
              disabled={isPending}
              onClick={() =>
                startWalk({
                  ids: result.ids,
                  loop,
                  step: 0,
                  key: crypto.randomUUID?.() ?? Date.now().toString(36),
                })
              }
            >
              {t.start}
              <ArrowRight size={19} />
            </button>
            {hasPaid && (
              <button className="walk-text-link" onClick={save} disabled={isPending}>
                {t.save}
              </button>
            )}
          </div>
          <GuideMap
            key={result.ids.join("-") + loop + present + (present ? fixTime : "")}
            active={picked?.id ?? null}
            places={places}
            onSelect={select}
            loop={loop}
            approach={present ? start : undefined}
          />
          <p className={css.hint}>
            {t.calc} {t.startInfo}
          </p>
          {offer && spot && (
            <aside className={css.fish}>
              <div className={css.kicker}>
                <Fish size={20} />
                {t.ad}
              </div>
              <h3>{t.taste}</h3>
              <p>{t.fish}</p>
              <small>
                {spot.address} · {t.estimate}{" "}
                {offer.arrival.toLocaleTimeString(locale, {
                  timeZone: "Europe/Amsterdam",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </small>
              <label>
                <input
                  type="checkbox"
                  checked={fish === offer.id}
                  onChange={(e) => setFish(e.target.checked ? offer.id : undefined)}
                />
                {t.tasteAction} · +{result.extraMinutes} {t.minutes}
              </label>
              {fish === offer.id && (
                <button
                  type="button"
                  className="walk-text-link"
                  onClick={() => document.getElementById("route-preview")?.scrollIntoView()}
                >
                  {t.route} · {result.duration} {t.minutes} ↑
                </button>
              )}
            </aside>
          )}
          <div className={css.list}>
            <h3>{t.route}</h3>
            <ol>
              {places.map((p, i) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-expanded={p.id === selected}
                    onClick={() => select(p.id === selected ? null : p.id)}
                  >
                    <span>{i + 1}</span>
                    <strong>{p.name}</strong>
                    {p.image && <Image src={p.image} width={90} height={90} alt="" />}
                  </button>
                  {selected === p.id && (
                    <div className={css.detail}>
                      <p>{p.shortDescription}</p>
                      <Directions place={p} locale={locale} compact /> <TicketLink id={p.id} />
                    </div>
                  )}
                </li>
              ))}
            </ol>
            {loop && (
              <div className={css.return}>
                <RotateCcw size={16} />
                {t.back} {first.name}
              </div>
            )}
          </div>
          <div className={css.action}>
            {hasPaid ? (
              <button type="button" className="walk-text-link" onClick={save} disabled={isPending}>
                {t.save}
                <ArrowRight size={18} />
              </button>
            ) : (
              <Link href="/pricing" className="walk-text-link">
                {t.price}
                <ArrowRight size={18} />
              </Link>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function Walker({
  walk,
  onPause,
  onMove,
}: {
  walk: Walk;
  onPause: () => void;
  onMove: (walk: Walk | null) => void;
}) {
  const { ids, step, loop } = walk;
  const locale = useLocale() as Locale;
  const t = plannerCopy[locale];
  const { hasPaid } = useAuth();
  const gps = useGeolocation({ resumeKey: walk.key });
  const now = useCurrentTime();
  const places = useMemo(() => routePlaces(ids, locale), [ids, locale]);
  const [pin, setPin] = useState<string | null>(null);
  const returning = step === places.length;
  const active = places[step] ?? places[0];
  const count = places.length + Number(loop);
  const nearby = nearbyCandidate([active], gps.position);
  const sample = sampleWalk.findIndex((s) => s.id === active.id);
  const closed = now && ["S030", "S031", "S032"].includes(active.id) && !fishStopOpen(active.id, now);
  function go(to: number) {
    setPin(null);
    if (to >= count) {
      gps.disableLocation();
      onMove(null);
    } else onMove({ ...walk, step: to });
  }
  return (
    <div className={css.walk}>
      <div className={css.bar}>
        <span>{returning ? t.back + " " + active.name : t.step + " " + (step + 1) + " / " + places.length}</span>
        <button
          type="button"
          onClick={() => {
            gps.disableLocation();
            onPause();
          }}
        >
          <Pause size={15} />
          {t.pause}
        </button>
      </div>
      <div className={css.track}>
        <span style={{ width: ((step + 1) * 100) / count + "%" }} />
      </div>
      <div className={css.stage}>
        <div>
          {active.image && (
            <Image className={css.scene} priority src={active.image} width={840} height={440} alt="" />
          )}
          {nearby && (
            <div className={css.kicker} role="status">
              <LocateFixed size={16} />
              {t.near}
            </div>
          )}
          <h1>
            {returning ? t.back + " " : ""}
            {active.name}
          </h1>
          {closed && <p className={css.notice}>{t.closed}</p>}
          <Directions
            place={active.id === "L001" ? { ...active, coords: { lat: 52.1587506, lng: 4.4929145 } } : active}
            locale={locale}
          />
          {!returning && <p className={css.story}>{active.shortDescription}</p>}
          {!returning && active.hasStory && (
            <Link
              className="walk-text-link"
              href={hasPaid ? active.detailHref : sample >= 0 ? sampleLink(sample, true) : "/pricing"}
            >
              {hasPaid ? guideCopy[locale].stop : sample >= 0 ? t.free : t.price}
              <ArrowRight size={18} />
            </Link>
          )}
          <div className={css.action}>
            {step > 0 && (
              <button className="walk-text-link" onClick={() => go(step - 1)}>
                <ArrowLeft size={17} />
                {t.previous}
              </button>
            )}
            <button className="walk-button" onClick={() => go(step + 1)}>
              {step === count - 1 ? t.finish : closed ? t.skip : t.next}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
        <div>
          <button
            type="button"
            className={css.gps}
            onClick={gps.enabled ? gps.disableLocation : gps.requestLocation}
          >
            <LocateFixed size={17} />
            {gps.enabled ? guideCopy[locale].stopGps : t.locate}
          </button>
          <GpsStatus gps={gps} locale={locale} />
          <GuideMap
            active={pin ?? active.id}
            places={places}
            position={gps.position}
            loop={loop}
            onSelect={setPin}
          />
          {pin && pin !== active.id && (
            <button className="walk-text-link" onClick={() => go(ids.indexOf(pin))}>
              {t.continue} · {getRoutePlaceById(pin)?.name}
              <ArrowRight size={16} />
            </button>
          )}
          <p className={css.hint}>{t.stopInfo}</p>
          {!returning && <TicketPanel id={active.id} placement="route" />}
        </div>
      </div>
    </div>
  );
}
