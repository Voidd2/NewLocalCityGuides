"use client";
import { BetaFeedback } from "../feedback/BetaFeedback";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  LocateFixed,
  Clock3,
  Route,
  MapPin,
  RotateCcw,
  UsersRound,
  Heart,
  Pause,
  Check,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useFilmLocale } from "../location/use-film-locale";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { useGuideData } from "@/components/guide/GuideData";
import { tastingInfo, tastingOpen, tastingStops, isTastingStop } from "@/data/tastings";
import { availableTastings } from "@/data/route-conditions";
import { useWalkProfile } from "@/lib/use-walk-profile";
import { SwipePicker } from "./SwipePicker";
import { BreakOption } from "./Breaks";
import { familyText, Challenge } from "./Family";
import { TastingHours } from "./TastingHours";
import { calculateWalk } from "@/lib/calculate-walk";
import { useWalkingNetwork } from "@/lib/use-walking-network";
import { useGeolocation } from "@/lib/use-geolocation";
import { nearbyCandidate, MAX_GUIDE_ACCURACY } from "@/lib/guide-navigation";
import { FilmOffer } from "@/components/location/GuideFilm";
import { guideCopy } from "@/components/location/guide-copy";
import type { GeoPoint } from "@/lib/route-engine";
import { savePosition, saveRoute } from "@/lib/saved-routes";
import { moveWalk, saveActiveWalk, useActiveWalk, type Walk } from "@/lib/active-walk";
import { useAuth } from "@/lib/auth-context";
import { GuideMap } from "@/components/routes/GuideMap";
import { Directions, gpsCopy } from "@/components/map/Directions";
import { AdvanceTickets } from "../activiteiten/AdvanceTickets";
import { useFavourites } from "@/components/ontdek/PlaceCard";
import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { sampleLink, sampleWalk } from "@/lib/sample-walk";
import { plannerCopy } from "./copy";
import css from "./plan.module.css";

// Keep refresh, language switches and the browser back button on the walk.
// Route data stays on this device. A copied URL cannot restore someone else's walk.
function showWalk(active: boolean) {
  const url = new URL(window.location.href);
  if (active) url.searchParams.set("resume", "1");
  else url.searchParams.delete("resume");
  if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  window.scrollTo({ top: 0, behavior: "instant" });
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
  const { user, isLoading } = useAuth();
  if (!user || isLoading) return null;
  return <ScopedPlanner key={user.id} initial={initial} owner={user.id} />;
}
function ScopedPlanner({ initial, owner }: { initial: string; owner: string }) {
  const { getRoutePlaceById } = useGuideData();
  const current = useActiveWalk(owner);
  const walk = current?.ids.every(id => getRoutePlaceById(id)?.coords) ? current : null;
  const [score, setScore] = useState<number | null>(null);
  const walking = useSearchParams().get("resume") === "1";
  useEffect(() => {
    if (walking && walk) savePosition(null);
  }, [walking, walk]);
  const [lost, setLost] = useState(false);
  const locale = useFilmLocale();
  const t = plannerCopy[locale];
  function move(next: Walk | null, stay = false) {
    if (walk && next && walk.key !== next.key && !window.confirm(t.replace)) return;
    setScore(next ? null : walk?.stars?.length ?? 0);
    setLost(!saveActiveWalk(owner, next));
    if (!stay) showWalk(!!next);
  }
  return (
    <div lang={locale} className={"walk-wrap " + css.wrap}>
      {lost && <p role="status">{t.lost}</p>}
      {walking && walk ? (
        <Walker key={walk.key} walk={walk} onPause={() => showWalk(false)} onMove={move} />
      ) : score !== null && !walk ? (
        <div className={css.finished}>
          <Check />
          <h1>{t.done}</h1>
          {score > 0 && (
            <p className="font-bold">
              ★ {score} {score === 1 ? familyText[locale].oneStar : familyText[locale].stars}
            </p>
          )}
          <button className="walk-button" onClick={() => { setScore(null); showWalk(false); }}>
            {t.newWalk}
            <ArrowRight size={18} />
          </button>
          <BetaFeedback context="walk" />
          <NewsletterSignup source="routes" variant="wide" />
        </div>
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
              <button className={css.resume} onClick={() => showWalk(true)}>
                <span>
                  {t.resume}
                  <small>{walk.step === walk.ids.length && t.back + " "}{getRoutePlaceById(walk.ids[walk.step] ?? walk.ids[0])?.name}</small>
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
  const locale = useFilmLocale();
  const t = plannerCopy[locale];
  const { hasGuide } = useAuth();
  const router = useRouter();
  const guide = useGuideData();
  const { locations, aliases, starts, routePlaces, getRoutePlaceById } = guide;
  const profile = useWalkProfile(locations);
  const f = familyText[locale];
  const [family, setFamily] = useState(false);
  const [cheese, setCheese] = useState<string>();
  const { graph, reload } = useWalkingNetwork();
  const gps = useGeolocation();
  const now = useCurrentTime();
  const [choice, setStart] = useState<GeoPoint | string>(initial);
  const start =
    typeof choice !== "string" || starts.some((p) => p.id === choice)
      ? choice
      : (aliases[choice] ?? "L023");
  const [minutes, setMinutes] = useState(0);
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
      setCheese(undefined);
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
      loop,
      now,
      favourites: personal && favourites ? favourites.split(",") : [],
      family,
      preferred: profile.liked,
      excluded: profile.excluded,
      fish: false,
      cheese: false,
    };
    const route = calculateWalk(graph, options, guide);
    const addFish = !!fish && fish === route?.offer?.id;
    const addCheese = !!cheese && cheese === route?.cheeseOffer?.id;
    return addFish || addCheese ? calculateWalk(graph, { ...options, fish: addFish, cheese: addCheese }, guide) : route;
  }, [
    graph,
    guide,
    now,
    start,
    minutes,
    loop,
    personal,
    favourites,
    fish,
    cheese,
    family,
    profile.liked,
    profile.excluded,
  ]);
  const places = useMemo(() => routePlaces(result?.ids ?? []), [result, routePlaces]);
  const empty = profile.excluded.length >= locations.length;
  const first = places[0];
  const present = typeof start !== "string";
  const picked = places.find((p) => p.id === selected);
  const isPending = gps.enabled;
  const disabled = isPending || profile.isLoading;
  const metric = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  function save() {
    const saved = saveRoute("Leiden · " + first.name, result!.ids, {
      isLoop: loop,
      ...(family ? { family: true, stars: [] } : {}),
    });
    router.push("/my-routes/" + saved.id);
  }
  return (
    <div className={css.grid}>
      <div>
        {hasGuide && <FilmOffer />}
        <section className={css.controls} onChange={() => select(null)}>
          <div>
            <div className={css.startTitle}>
              <label htmlFor="plan-start" className={css.label}>
                {t.from}
              </label>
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
            </div>
            <div className={css.start}>
              <MapPin size={18} />
              <select
                id="plan-start"
                value={present ? "here" : start}
                onChange={(e) => {
                  disableLocation();
                  setStart(e.target.value);
                  setFish(undefined);
                  setCheese(undefined);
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
            <GpsStatus gps={gps} locale={locale} />
          </div>
          <SwipePicker profile={profile} locale={locale} />
          <label className={css.duration}>
            {f.time}
            <select
              aria-label={f.time}
              value={minutes}
              onChange={(e) => {
                setMinutes(Number(e.target.value));
                select(null);
              }}
            >
              {[0, 30, 60, 90, 120].map((n) => (
                <option key={n} value={n}>
                  {n ? n + " " + t.minutes : f.flex}
                </option>
              ))}
            </select>
          </label>
          <div className={css.checks}>
            <label>
              <UsersRound size={17} />
              {f.mode}
              <input type="checkbox" checked={family} onChange={(e) => setFamily(e.target.checked)} />
            </label>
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
      {!graph || !result || profile.isLoading ? (
        <div role="status" className={css.wait}>
          {graph === null ? (
            <>
              <p>{t.loadError}</p>
              <button className="walk-button" onClick={reload}>
                {t.retry}
              </button>
            </>
          ) : graph && now && !profile.isLoading ? (
            empty ? (
              f.none
            ) : (
              t.outside
            )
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
              {result.originSkipped && <p>{f.skipStart}</p>}
              {(present || result.originSkipped) && result.approach >= 20 && (
                <p>
                  {t.fromHere} · {Math.round(result.approach)} m
                </p>
              )}
            </div>
            {first.image && <Image alt="" src={first.image} width={176} height={176} className={css.cover} />}
          </div>
          {minutes > 0 && result.baseDuration > minutes && <p className={css.notice}>{t.over}</p>}
          {isPending && (
            <button className={css.gps} type="button" onClick={disableLocation}>
              {guideCopy[locale].stopGps}
            </button>
          )}
          <div className={css.action}>
            <button
              className="walk-button"
              disabled={disabled}
              onClick={() =>
                startWalk({
                  ids: result.ids,
                  loop: loop && places.length > 1,
                  step: 0,
                  family,
                  stars: [],
                  key: crypto.randomUUID?.() ?? Date.now().toString(36),
                })
              }
            >
              {t.start}
              <ArrowRight size={19} />
            </button>
            {hasGuide && places.length > 1 && (
              <button className="walk-text-link" onClick={save} disabled={disabled}>
                {t.save}
              </button>
            )}
          </div>
          <AdvanceTickets ids={result.ids} priority={picked?.id} />
          <GuideMap
            key={result.ids.join("-") + loop + present + (present ? fixTime : "")}
            active={picked?.id ?? null}
            places={places}
            onSelect={select}
            loop={loop}
            approach={
              present ? start : result.originSkipped ? (getRoutePlaceById(start)?.coords ?? undefined) : undefined
            }
          />
          <p className={css.hint}>
            {family ? f.pace : t.calc} {t.startInfo}
          </p>
          {now && (
            <section className={css.pauses}>
              <h3>{f.taste}</h3>
              {!tastingStops.some((t) => t.id === first.id && t.kind === "fish") && (
                <BreakOption
                  kind="fish"
                  locale={locale}
                  offer={result.offer}
                  now={now}
                  included={!!result.fish}
                  onToggle={setFish}
                  family={family}
                />
              )}
              {first.id !== "S051" && (
                <BreakOption
                  kind="cheese"
                  locale={locale}
                  offer={result.cheeseOffer}
                  now={now}
                  included={!!result.cheese}
                  onToggle={setCheese}
                  family={family}
                />
              )}
              {(result.fish || result.cheese) && (
                <button
                  type="button"
                  className="walk-text-link"
                  onClick={() => document.getElementById("route-preview")?.scrollIntoView()}
                >
                  {t.route} · {result.duration} {t.minutes} ↑
                </button>
              )}
            </section>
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
                      <p>{p.shortDescriptionLocalized[locale]}</p>
                      {p.hasStory && (
                        <button
                          type="button"
                          className={css.remove}
                          onClick={() => {
                            profile.choose(p.id, "seen");
                            select(null);
                          }}
                        >
                          <Check size={16} />
                          {f.done}
                        </button>
                      )}
                      <Directions place={p} locale={locale} compact />
                    </div>
                  )}
                </li>
              ))}
            </ol>
            {loop && places.length > 1 && (
              <div className={css.return}>
                <RotateCcw size={16} />
                {t.back} {first.name}
              </div>
            )}
          </div>
          <div className={css.action}>
            {hasGuide ? (
              places.length < 2 ? null : (
                <button type="button" className="walk-text-link" onClick={save} disabled={disabled}>
                  {t.save}
                  <ArrowRight size={18} />
                </button>
              )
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
  onMove: (walk: Walk | null, stay?: boolean) => void;
}) {
  const { ids, step, loop } = walk;
  const { getRoutePlaceById, routePlaces, locations } = useGuideData();
  const profile = useWalkProfile(locations);
  const locale = useFilmLocale();
  const t = plannerCopy[locale];
  const { hasGuide } = useAuth();
  const gps = useGeolocation({ resumeKey: walk.key });
  const now = useCurrentTime();
  const places = useMemo(() => routePlaces(ids), [ids, routePlaces]);
  const [pin, setPin] = useState<string | null>(null);
  const returning = step === places.length;
  const active = places[step] ?? places[0];
  const count = places.length + Number(loop);
  const nearby = nearbyCandidate([active], gps.position);
  const sample = sampleWalk.findIndex((s) => s.id === active.id);
  const taste = now ? tastingInfo(active.id, locale, now) : undefined;
  const origin = gps.position && gps.position.accuracy <= MAX_GUIDE_ACCURACY ? gps.position : null;
  const tasting = !returning && isTastingStop(active.id);
  const { graph } = useWalkingNetwork(tasting && !!origin);
  const closed = tasting && (!now || !availableTastings(now, origin, graph, walk.family)
    .some(stop => stop.id === active.id));
  const stars = walk.stars ?? [];
  const openPlaces = useMemo(
    () => places.filter((p) => !isTastingStop(p.id) ||
      (!(p.id === active.id && closed) && now && tastingOpen(p.id, now, 10))),
    [places, now, active.id, closed],
  );
  const f = familyText[locale];
  function go(to: number, confirm = false) {
    setPin(null);
    const next = moveWalk(walk, to, confirm);
    if (!next) gps.disableLocation();
    onMove(next);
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
            <Image className={css.scene} preload sizes="(max-width: 850px) 91vw, (max-width: 1240px) 40vw, 490px" src={active.image} width={840} height={440} alt="" />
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
          {taste && !returning && (
            <>
              <TastingHours id={active.id} locale={locale} at={now} />
              <p className={css.hint}>{taste.disclosure}</p>
            </>
          )}
          {closed && now && <p className={css.notice}>{f.closed}</p>}
          <AdvanceTickets placement="route" ids={ids.slice(step)} visited={walk.visited} />
          {!closed && <Directions place={active} locale={locale} />}
          {!returning && !closed && hasGuide && (
            <FilmOffer key={active.id} id={active.id} name={active.name} />
          )}
          {!returning && !closed && <p className={css.story}>{taste?.description ?? active.shortDescriptionLocalized[locale]}</p>}
          {walk.family && !returning && !closed && (
            <Challenge
              id={active.id}
              locale={locale}
              custom={taste?.family}
              earned={stars.includes(active.id)}
              count={stars.length}
              award={() => onMove({ ...walk, stars: [...stars, active.id] }, true)}
            />
          )}

          {!returning && active.hasStory && (
            <Link
              className="walk-text-link"
              href={hasGuide ? active.detailHref + "?back=/plan" : sample >= 0 ? sampleLink(sample, true) : "/pricing"}
            >
              {hasGuide ? guideCopy[locale].stop : sample >= 0 ? t.free : t.price}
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
            <button
              className="walk-button"
              disabled={profile.isLoading}
              onClick={() => {
                if (!returning && !closed && active.hasStory) profile.choose(active.id, "seen");
                go(step + 1, !returning && !closed);
              }}
            >
              {closed
                ? t.skip
                : (active.hasStory && !returning ? f.done + " · " : "") +
                  (step === count - 1 ? t.finish : t.continue)}
              <ArrowRight size={17} />
            </button>
          </div>
          {!returning && active.hasStory && (
            <button type="button" className="walk-text-link" onClick={() => go(step + 1)}>
              {t.skip}
            </button>
          )}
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
            places={openPlaces}
            position={gps.position}
            loop={loop}
            onSelect={setPin}
          />
          {pin && pin !== active.id && openPlaces.some((p) => p.id === pin) && (
            <button className="walk-text-link" onClick={() => go(ids.indexOf(pin))}>
              {t.continue} · {getRoutePlaceById(pin)?.name}
              <ArrowRight size={16} />
            </button>
          )}
          <p className={css.hint}>{t.stopInfo}</p>
        </div>
      </div>
    </div>
  );
}
