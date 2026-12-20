"use client";

import { TicketPanel } from "@/components/activiteiten/Tickets";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, ArrowUpRight, Check, LocateFixed, MapPin, Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { getSavedRouteById, markArrived, ROUTES_CHANGED_EVENT, updateRouteOrder, type SavedRoute } from "@/lib/saved-routes";
import { routePlaces } from "@/lib/route-places";
import { usePremiumRoutes } from "@/lib/use-premium-routes";
import { isLocationVideoPublished } from "@/data/media-manifest";
import { haversineMeters, optimizeRouteOrder, rotateLoopFromNearest } from "@/lib/route-engine";
import { useGeolocation } from "@/lib/use-geolocation";
import { useWalkingNetwork } from "@/lib/use-walking-network";
import { Directions,gpsCopy } from "@/components/map/Directions";
import { MAX_GUIDE_ACCURACY, nearbyCandidate } from "@/lib/guide-navigation";
import { guideCopy } from "@/components/location/guide-copy";
import { GuideMap, GuideExtras } from "@/components/routes/GuideMap";

const action = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-navy-900 px-5 text-sm font-bold text-white hover:bg-navy-700";
const secondary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-navy-900/20 bg-white px-5 text-sm font-semibold text-navy-900 hover:border-navy-800";

export function SavedRouteWalker() {
  const { routes } = usePremiumRoutes();
  const t = useTranslations("walker");
  const tCommon = useTranslations("common");
  const locale = useLocale() as Locale;
  const copy = guideCopy[locale];
  const { id } = useParams<{ id: string }>();
  const [route, setRoute] = useState<SavedRoute | null | undefined>();
  const [selected, setSelected] = useState<string | null>(null);
  const [optimized, setOptimized] = useState(false);
  const gps = useGeolocation({resumeKey: route && route.arrivedLocationIds.length < route.locationIds.length ? route.id : undefined});
  const {graph} = useWalkingNetwork(Boolean(route && !routes.some(r=>r.id===route.sourceRouteId && r.type==="cycling")));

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

  const places = useMemo(() => routePlaces(route?.locationIds ?? [], locale), [route, locale]);
  if (route === undefined) return <p className="p-12 text-center">{tCommon("loading")}</p>;
  if (!route || !places.length) return <section className="mx-auto max-w-lg space-y-4 p-12 text-center">
    <h1 className="font-display text-3xl">{t("routeNotFound")}</h1>
    <Link href="/my-routes" className={action}>{t("backToMyRoutes")}</Link>
  </section>;

  const source = routes.find((r) => r.id === route.sourceRouteId || r.title === route.name);
  const loop = route.isLoop ?? source?.isLoop;
  const pending = places.filter((place) => !route.arrivedLocationIds.includes(place.id));
  const suggested = nearbyCandidate(pending, gps.position);
  const active = places.find((place) => place.id === selected) ?? suggested ?? pending[0];
  const visited = active && route.arrivedLocationIds.includes(active.id);
  const distance = gps.position && active?.coords ? Math.round(haversineMeters(gps.position, active.coords)) : null;
  const progress = places.length - pending.length;
  const accurate = gps.position && gps.position.accuracy <= MAX_GUIDE_ACCURACY;

  function reorder() {
    if (!gps.position || !route || !accurate) return;
    const visited = route.locationIds.filter((item) => route.arrivedLocationIds.includes(item));
    const walking = source?.type === "cycling" ? null : graph?.order(pending,gps.position,Boolean(loop));
    const ordered = walking ?? (loop ? rotateLoopFromNearest(pending, gps.position) : optimizeRouteOrder(pending, gps.position));
    if (updateRouteOrder(id, [...visited, ...ordered.map((item) => item.id)])) {
      setSelected(null);
      setOptimized(true);
    }
  }

  return <section className="mx-auto max-w-5xl space-y-6 px-5 py-6 text-navy-900">
    <Link href="/my-routes" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
      <ArrowLeft size={17} /> {t("backToMyRoutes")}
    </Link>
    <header>
      <h1 className="font-display text-4xl">{route.name}</h1>
      <p className="mt-2 text-sm">{progress}/{places.length} {t("stopsVisited")}</p>
      <div role="progressbar" aria-label={t("stopsVisited")} aria-valuenow={progress} aria-valuemax={places.length}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-navy-900/10">
        <div className="h-full rounded-full bg-orange-500" style={{ width: progress / places.length * 100 + "%" }} />
      </div>
    </header>

    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        {!pending.length && <div className="rounded-2xl bg-navy-900 p-5 text-white" role="status">
          <h2 className="font-display text-3xl">{t("routeCompleted")}</h2>
          <p className="mt-2">{copy.finished}</p>
          {loop && <div className="mt-4"><Directions place={places[0]} cycling={source?.type==="cycling"} locale={locale} label={{nl:"Terug naar",en:"Return to",de:"Zurück zu"}[locale]+" "+places[0].name} /></div>}
        </div>}
        {active && <article id="active-stop" className="scroll-mt-24 space-y-4 rounded-[20px] border border-navy-900/10 bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-700" aria-live="polite">
                {visited ? t("visited") : active.id === suggested?.id ? copy.proximity : selected ? copy.stop : t("nextStop")}
              </p>
              <h2 className="mt-1 font-display text-3xl">{active.name}</h2>
              {distance !== null && distance > 10 && accurate && <p className="mt-1 text-sm text-navy-700">{t("distanceAway", { distance })}</p>}
            </div>
            {active.image && <Image alt="" width={168} height={168} src={active.image} className="size-20 rounded-xl object-cover" />}
          </div>
          <p className="line-clamp-4 text-sm leading-6 text-gray-600">{active.shortDescription}</p>
          {suggested?.id === active.id && <p className="text-sm">{copy.confirm}</p>}
          <div className="flex flex-wrap gap-2">
            {visited ? <>
              {isLocationVideoPublished(active.id) && <Link className={action}
                href={`${active.detailHref}?back=/my-routes/${id}&view=video`}><Play size={16} />{t("watchVideo")}</Link>}
              <Link className={action} href={`${active.detailHref}?back=/my-routes/${id}`}>
                {copy.stop} <ArrowUpRight size={17} />
              </Link>
              {pending.length > 0 && <button className={secondary} onClick={() => setSelected(null)}>{t("nextStop")} →</button>}
            </> : <>
              <button className={action} onClick={() => {
                setSelected(active.id);
                markArrived(id, active.id);
              }}><Check size={18} /> {t("iArrived")}</button>
              <Directions place={active} locale={locale} cycling={source?.type==="cycling"} />
            </>}
          </div>
          {visited && <TicketPanel id={active.id} placement="story" />}
        </article>}

        <div className="flex flex-wrap items-center gap-2">
          {gps.enabled ? <>
            {gps.status === "requesting" && <span role="status" className="text-sm">{gps.errorCode?gpsCopy[locale].retry:t("locating")}</span>}
            {pending.length > 1 && <button className={secondary} onClick={reorder} disabled={!accurate}>{t("resumeFromHere")}</button>}
            <button className="min-h-11 px-2 text-sm underline" onClick={gps.disableLocation}>{copy.stopGps}</button>
          </> : <button className={secondary} onClick={gps.requestLocation}>
            <LocateFixed size={18} /> {t("useMyLocation")}
          </button>}
        </div>
        {(gps.status === "denied" || gps.status === "unavailable" || gps.status === "error") &&
          <p role="status" className="text-sm text-orange-700">{gps.status === "denied" ? t("gpsDenied") : t("gpsUnavailable")}</p>}
        {gps.position && !accurate && <p role="status" className="text-sm text-orange-700">{copy.inaccurate}</p>}
        {optimized && <p role="status" className="text-sm">{t("routeOptimized")}</p>}
        <GuideMap cycling={source?.type === "cycling"} places={places} active={active?.id ?? null} loop={loop} position={gps.position} onSelect={setSelected} />
      </div>
      <div className="space-y-5">
        <h2 className="font-display text-2xl">{t("liveRoute")}</h2>
        <ol className="space-y-2">
          {places.map((place, index) => {
            const done = route.arrivedLocationIds.includes(place.id);
            return <li key={place.id}>
              <button className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border p-3 text-left ${active?.id === place.id ? "border-navy-900 bg-warm-100" : "border-navy-900/10 bg-white"}`}
                aria-pressed={active?.id === place.id} onClick={() => {
                  setSelected(place.id);
                  requestAnimationFrame(() => document.getElementById("active-stop")?.scrollIntoView({ block: "nearest" }));
                }}>
                <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? "bg-navy-900 text-white" : "bg-warm-100"}`}>
                  {done ? <Check aria-label={t("visited")} size={18} /> : index + 1}
                </span>
                <span className="flex-1 font-semibold">{place.name}</span>
                {place.image ? <Image alt="" width={96} height={96} src={place.image} className="size-12 rounded-lg object-cover" />
                  : <MapPin size={20} className="mr-3" />}
              </button>
            </li>;
          })}
        </ol>
        <GuideExtras route={source} />
      </div>
    </div>
  </section>;
}
