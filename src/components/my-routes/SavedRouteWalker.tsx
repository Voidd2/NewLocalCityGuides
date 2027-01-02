"use client";
import { BetaFeedback } from "../feedback/BetaFeedback";

import { Challenge } from "@/components/planner/Family";
import {useWalkProfile} from "@/lib/use-walk-profile";
import {TastingHours} from "@/components/planner/TastingHours";
import { AdvanceTickets } from "@/components/activiteiten/AdvanceTickets";
import { ticketFor } from "@/data/affiliate-offers";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, ArrowUpRight, Check, LocateFixed, MapPin, Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import {
  addRouteStar, getSavedPosition, getSavedRouteById, markArrived, nextPendingStop,
  ROUTES_CHANGED_EVENT, savePosition, updateRouteOrder, type SavedRoute,
} from "@/lib/saved-routes";
import { useAuth } from "@/lib/auth-context";
import { useGuideData } from "@/components/guide/GuideData";
import { usePremiumRoutes } from "@/lib/use-premium-routes";
import { isLocationVideoPublished } from "@/data/video-status";
import { availableTastings, reorderAvailableStops } from "@/data/route-conditions";
import { isTastingStop, tastingSchedule } from "@/data/tastings";
import { haversineMeters, optimizeRouteOrder, rotateLoopFromNearest } from "@/lib/route-engine";
import { useGeolocation } from "@/lib/use-geolocation";
import { useWalkingNetwork } from "@/lib/use-walking-network";
import { Directions,gpsCopy } from "@/components/map/Directions";
import { MAX_GUIDE_ACCURACY, nearbyCandidate } from "@/lib/guide-navigation";
import { guideCopy } from "@/components/location/guide-copy";
import { GuideMap, GuideExtras, useGuideClock } from "@/components/routes/GuideMap";

const action = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-navy-900 px-5 text-sm font-bold text-white hover:bg-navy-700";
const secondary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-navy-900/20 bg-white px-5 text-sm font-semibold text-navy-900 hover:border-navy-800";

const unavailable = {
  nl: {
    title: "Nu buiten de route",
    reason: "We slaan een pauze over als de zaak dicht is of er te weinig tijd is voor tien minuten ter plekke. De stop blijft bewaard.",
    finished: "Je hebt alle beschikbare stops bezocht.",
  },
  en: {
    title: "Currently off the route",
    reason: "We skip a stop if it’s closed or there’s too little time for a ten-minute visit. It stays on your saved route.",
    finished: "You’ve visited all available stops.",
  },
  de: {
    title: "Derzeit nicht auf der Route",
    reason: "Wir überspringen geschlossene Geschäfte und Stopps, für die keine zehn Minuten mehr bleiben. Sie bleiben gespeichert.",
    finished: "Du hast alle verfügbaren Stopps besucht.",
  },
};

export function SavedRouteWalker() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  return user ? <Walker key={user.id + ":" + id} id={id} /> : null;
}

function Walker({ id }: { id: string }) {
  const { routePlaces } = useGuideData();
  const { routes } = usePremiumRoutes();
  const t = useTranslations("walker");
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;
  const copy = guideCopy[locale];
  const [route, setRoute] = useState<SavedRoute | null | undefined>();
  const [selected, setSelected] = useState<string | null>(() => {
    const saved = getSavedPosition();
    return saved?.routeId === id ? saved.stopId : null;
  });
  const [optimized, setOptimized] = useState(false);
  const profile=useWalkProfile();
  const source = route && routes.find((r) => r.id === route.sourceRouteId || r.title === route.name);
  const needsClock = Boolean(route?.locationIds.some(isTastingStop) || source?.featuredLocalStop || source?.conditionalStops?.length);
  const now = useGuideClock(needsClock);
  const open = useMemo(() => now ? availableTastings(now) : [], [now]);
  const hasPending = route?.locationIds.some((item) =>
    !route.arrivedLocationIds.includes(item) && (!isTastingStop(item) || open.some((s) => s.id === item)));
  const gps = useGeolocation({resumeKey: hasPending ? route?.id : undefined});
  const {graph} = useWalkingNetwork(Boolean(route && source?.type !== "cycling"));

  useEffect(() => {
    const refresh = () => setRoute(getSavedRouteById(id) ?? null);
    const frame = requestAnimationFrame(refresh);
    window.addEventListener(ROUTES_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(ROUTES_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [id]);

  const saved = useMemo(() => routePlaces(route?.locationIds ?? []), [route, routePlaces]);
  const accurate = gps.position && gps.position.accuracy <= MAX_GUIDE_ACCURACY;
  const origin = accurate ? gps.position : saved.find((p) => p.id === route?.arrivedLocationIds.at(-1))?.coords;
  const available = useMemo(() => now && origin ? availableTastings(now, origin, graph, route?.family) : open,
    [now, origin, graph, open, route?.family]);
  const { places, skipped } = useMemo(() => {
    const skipped = saved.filter((p) => isTastingStop(p.id) && !available.some((s) => s.id === p.id));
    return { places: skipped.length ? saved.filter((p) => !skipped.includes(p)) : saved, skipped };
  }, [saved, available]);
  const inProgress = route?.locationIds.some(stop => !route.arrivedLocationIds.includes(stop));
  useEffect(() => {
    if (inProgress) savePosition({ routeId: id, stopId: selected });
  }, [inProgress, id, selected]);
  if (route === undefined || (needsClock && !now)) return <p className="p-12 text-center">{tCommon("loading")}</p>;
  if (!route || !saved.length) return <section className="mx-auto max-w-lg space-y-4 p-12 text-center">
    <h1 className="font-display text-3xl">{t("routeNotFound")}</h1>
    <Link href="/my-routes" className={action}>{t("backToMyRoutes")}</Link>
  </section>;

  const loop = (route.isLoop ?? source?.isLoop) && places[0]?.id === saved[0].id;
  const pending = places.filter((place) => !route.arrivedLocationIds.includes(place.id));
  const suggested = nearbyCandidate(pending, gps.position);
  const active = places.find((place) => place.id === selected) ?? suggested ?? pending[0];
  const visited = active && route.arrivedLocationIds.includes(active.id);
  const distance = gps.position && active?.coords ? Math.round(haversineMeters(gps.position, active.coords)) : null;
  const progress = saved.filter((place) => route.arrivedLocationIds.includes(place.id)).length;
  const pause = active && isTastingStop(active.id) ? tastingSchedule(active.id, locale) : null;
  const next = active && nextPendingStop(places, route.arrivedLocationIds, active.id);

  function chooseStop(stop: string) {
    setSelected(stop);
    requestAnimationFrame(() => {
      const card = document.getElementById("active-stop");
      const relevant = ticketFor(stop, locale, "route");
      const ticket = relevant && card?.closest("section")?.querySelector(
        `[data-advance-tickets] a[data-product="${relevant.id}"]`,
      );
      (ticket || card)?.scrollIntoView({ block: "nearest" });
    });
  }

  function reorder() {
    if (!gps.position || !route || !accurate) return;
    const visited = route.locationIds.filter((item) => route.arrivedLocationIds.includes(item));
    const walking = source?.type === "cycling" ? null : graph?.order(pending,gps.position,Boolean(loop));
    const ordered = walking ?? (loop ? rotateLoopFromNearest(pending, gps.position) : optimizeRouteOrder(pending, gps.position));
    const order = reorderAvailableStops(route.locationIds, [...visited, ...ordered.map((item) => item.id)]);
    if (updateRouteOrder(id, order)) {
      setSelected(null);
      setOptimized(true);
    }
  }

  return <section className="mx-auto max-w-5xl space-y-6 px-5 py-6 text-navy-900">
    <Link href="/my-routes" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
      <ArrowLeft size={17} /> {t("backToMyRoutes")}
    </Link>
    <header>
      <h1 className="font-display text-4xl [overflow-wrap:anywhere]">{route.name}</h1>
      <p className="mt-2 text-sm">{progress}/{saved.length} {t("stopsVisited")}</p>
      <div role="progressbar" aria-label={t("stopsVisited")} aria-valuenow={progress} aria-valuemax={saved.length}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-navy-900/10">
        <div className="h-full rounded-full bg-orange-500" style={{ width: progress / saved.length * 100 + "%" }} />
      </div>
    </header>

    <AdvanceTickets placement="route" ids={pending.map(place => place.id)} visited={route.arrivedLocationIds} priority={active?.id} />
    {!pending.length && progress > 0 && <BetaFeedback context="walk" />}
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        {!pending.length && progress > 0 && <div className="rounded-2xl bg-navy-900 p-5 text-white" role="status">
          <h2 className="font-display text-3xl">{progress === saved.length ? t("routeCompleted") : unavailable[locale].finished}</h2>
          {progress === saved.length && <p className="mt-2">{copy.finished}</p>}
          {loop && <div className="mt-4"><Directions place={places[0]} cycling={source?.type==="cycling"} locale={locale} label={{nl:"Terug naar",en:"Return to",de:"Zurück zu"}[locale]+" "+places[0].name} /></div>}
        </div>}
        {active && <article id="active-stop" className="scroll-mt-24 scroll-mb-[calc(6rem+env(safe-area-inset-bottom))] space-y-4 rounded-[20px] border border-navy-900/10 bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-700" aria-live="polite">
                {visited ? t("visited") : active.id === suggested?.id ? copy.proximity : selected === active.id ? copy.stop : t("nextStop")}
              </p>
              <h2 className="mt-1 font-display text-3xl [overflow-wrap:anywhere]">{active.name}</h2>
              {distance !== null && distance > 10 && accurate && <p className="mt-1 text-sm text-navy-700">{t("distanceAway", { distance })}</p>}
            </div>
            {active.image && <Image alt="" width={168} height={168} src={active.image} className="size-20 rounded-xl object-cover" />}
          </div>
          <p className="line-clamp-4 text-sm leading-6 text-gray-600">{active.shortDescription}</p>
          {pause && <>
            <TastingHours id={active.id} locale={locale} at={now} />
            <p className="text-sm">{pause.disclosure}</p>
          </>}
          {route.family && <Challenge id={active.id} locale={locale} custom={pause?.family}
            count={route.stars?.length ?? 0} earned={Boolean(route.stars?.includes(active.id))}
            award={() => addRouteStar(id, active.id)} />}
          {suggested?.id === active.id && <p className="text-sm">{copy.confirm}</p>}
          <div className="flex flex-wrap gap-2">
            {visited ? <>
              {isLocationVideoPublished(active.id) && <Link className={action}
                href={`${active.detailHref}?back=/my-routes/${id}&view=video`}><Play size={16} />{t("watchVideo")}</Link>}
              <Link className={action} href={`${active.detailHref}?back=/my-routes/${id}`}>
                {copy.stop} <ArrowUpRight size={17} />
              </Link>
              {next && <button className={secondary} onClick={() => chooseStop(next)}>{t("nextStop")} →</button>}
            </> : <>
              <button className={action} onClick={() => {
                setSelected(active.id);
                markArrived(id, active.id);
                if(active.hasStory)profile.choose(active.id,"seen");
              }}><Check size={18} /> {t("iArrived")}</button>
              <Directions place={active} locale={locale} cycling={source?.type==="cycling"} />
              {next && <button type="button" className="min-h-11 px-2 text-sm underline" onClick={() => chooseStop(next)}>
                {{ nl: "Voor nu overslaan", en: "Skip for now", de: "Vorerst überspringen" }[locale]}
              </button>}
            </>}
          </div>
        </article>}

        {skipped.length > 0 && <aside className="rounded-2xl bg-warm-100 p-5 text-sm">
          <h2 className="font-semibold">{unavailable[locale].title}</h2>
          <p className="mt-1 leading-6">{unavailable[locale].reason}</p>
          {skipped.map((place) => <div key={place.id} className="mt-3">
            <h3 className="font-semibold">{place.name}{route.arrivedLocationIds.includes(place.id) && " · " + t("visited")}</h3>
            <TastingHours id={place.id} locale={locale} at={now} />
          </div>)}
        </aside>}
        {(places.length > 0 || gps.enabled) && <div className="flex flex-wrap items-center gap-2">
          {gps.enabled ? <>
            {gps.status === "requesting" && <span role="status" className="text-sm">{gps.errorCode?gpsCopy[locale].retry:t("locating")}</span>}
            {pending.length > 1 && <button className={secondary} onClick={reorder} disabled={!accurate}>{t("resumeFromHere")}</button>}
            <button className="min-h-11 px-2 text-sm underline" onClick={gps.disableLocation}>{copy.stopGps}</button>
          </> : <button className={secondary} onClick={gps.requestLocation}>
            <LocateFixed size={18} /> {t("useMyLocation")}
          </button>}
        </div>}
        {(gps.status === "denied" || gps.status === "unavailable" || gps.status === "error") &&
          <p role="status" className="text-sm text-orange-700">{gps.status === "denied" ? t("gpsDenied") : t("gpsUnavailable")}</p>}
        {gps.position && !accurate && <p role="status" className="text-sm text-orange-700">{copy.inaccurate}</p>}
        {optimized && <p role="status" className="text-sm">{t("routeOptimized")}</p>}
        <GuideMap cycling={source?.type === "cycling"} places={places} active={active?.id ?? null} loop={loop} position={gps.position} onSelect={chooseStop} />
      </div>
      <div className="space-y-5">
        {places.length > 0 && <h2 className="font-display text-2xl">{t("liveRoute")}</h2>}
        {places.length > 0 && <ol className="space-y-2">
          {places.map((place, index) => {
            const done = route.arrivedLocationIds.includes(place.id);
            return <li key={place.id}>
              <button className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border p-3 text-left ${active?.id === place.id ? "border-navy-900 bg-warm-100" : "border-navy-900/10 bg-white"}`}
                aria-pressed={active?.id === place.id} onClick={() => chooseStop(place.id)}>
                <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? "bg-navy-900 text-white" : "bg-warm-100"}`}>
                  {done ? <Check aria-label={t("visited")} size={18} /> : index + 1}
                </span>
                <span className="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]">{place.name}</span>
                {place.image ? <Image alt="" width={96} height={96} src={place.image} className="size-12 rounded-lg object-cover" />
                  : <MapPin size={20} className="mr-3" />}
              </button>
            </li>;
          })}
        </ol>}
        <GuideExtras route={source ?? undefined} at={now} available={available} savedIds={route.locationIds} />
      </div>
    </div>
  </section>;
}
