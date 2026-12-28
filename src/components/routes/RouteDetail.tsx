"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, MapPin } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import type { RouteData } from "@/data/routes";
import { applyDateAwareRoute } from "@/data/route-conditions";
import { getSavedRoutes, saveRoute, ROUTES_CHANGED_EVENT } from "@/lib/saved-routes";
import { useWalkProfile } from "@/lib/use-walk-profile";
import { useGuideData } from "@/components/guide/GuideData";
import { GuideMap, GuideExtras } from "./GuideMap";
import { guideCopy } from "@/components/location/guide-copy";
import { AdvanceTickets } from "../activiteiten/AdvanceTickets";

export function RouteDetail({ route: base, reviewsEnabled }: { route: RouteData; reviewsEnabled: boolean }) {
  const t = useTranslations("routes");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { routePlaces, locations } = useGuideData();
  const profile = useWalkProfile(locations);
  const [includeAll, setIncludeAll] = useState(false);
  const full = useMemo(() => applyDateAwareRoute(base), [base]);
  const filtered = useMemo(() => full.locationIds.filter(id=>!profile.excluded.includes(id)),[full,profile.excluded]);
  const route = useMemo(() => includeAll ? full : {...full,locationIds:filtered,stops:filtered.length},[includeAll,full,filtered]);
  const copy = {
    nl:{all:"Toon ook bezochte en afgewezen plekken",plan:"Een nieuwe wandeling plannen",empty:"Je hebt op deze route geen nieuwe plekken meer."},
    en:{all:"Include visited and dismissed places",plan:"Plan another walk",empty:"No new stops left on this route."},
    de:{all:"Auch besuchte und abgelehnte Orte zeigen",plan:"Neuen Spaziergang planen",empty:"Auf dieser Route gibt es keine neuen Orte mehr."}
  }[locale];
  const places = useMemo(() => routePlaces(route.locationIds), [route.locationIds, routePlaces]);
  const [selected, setSelected] = useState<string | null>(null);
  const [savedRoutes, setSavedRoutes] = useState(getSavedRoutes);
  useEffect(() => {
    const refresh = () => setSavedRoutes(getSavedRoutes());
    window.addEventListener(ROUTES_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(ROUTES_CHANGED_EVENT, refresh);
  }, []);
  const existing = savedRoutes.find((saved) =>
    (saved.sourceRouteId === route.id || saved.name === route.title) &&
    saved.arrivedLocationIds.length<saved.locationIds.length &&
    saved.locationIds.every(id=>full.locationIds.includes(id)) &&
    saved.locationIds.filter(id=>!saved.arrivedLocationIds.includes(id)).length===route.locationIds.length &&
    route.locationIds.every((id) => saved.locationIds.includes(id)&&!saved.arrivedLocationIds.includes(id)),
  );

  function start() {
    if (!places.length || profile.isLoading) return;
    const saved = existing ?? saveRoute(route.title, route.locationIds, {
      sourceRouteId: route.id, isLoop: route.isLoop, featuredLocalStop: route.featuredLocalStop,
    });
    router.push(`/my-routes/${saved.id}`);
  }

  return <section className="space-y-6 text-navy-900">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h2 className="font-display text-3xl">{t("routeAndStops")} · {places.length}</h2>
      {places.length>0&&<button disabled={profile.isLoading} onClick={start} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-navy-900 px-6 text-sm font-bold text-white hover:bg-navy-700">
        {existing?.arrivedLocationIds.length ? guideCopy[locale].resume : t("startRoute")} <ArrowRight size={17} />
      </button>}
    </div>
    {filtered.length<full.locationIds.length&&<label className="flex min-h-11 items-center gap-3 text-sm font-medium">
      <input type="checkbox" className="size-5" checked={includeAll} onChange={event=>{setIncludeAll(event.target.checked);setSelected(null)}}/>
      {copy.all} ({full.locationIds.length-filtered.length})
    </label>}
    {!places.length&&<div className="space-y-3 rounded-2xl bg-warm-100 p-5"><p>{copy.empty}</p>
      <Link href="/plan" className="inline-flex min-h-11 items-center gap-2 font-semibold">{copy.plan}<ArrowRight size={18}/></Link>
    </div>}
    {route.activeVariant && <p className="rounded-2xl bg-orange-50 p-4">3 Oktober · Leidens Ontzet</p>}
    {!profile.isLoading && <AdvanceTickets placement="route" ids={places.map(place => place.id)} priority={selected ?? undefined} />}
    {places.length>0&&<div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <GuideMap cycling={route.type === "cycling"} places={places} active={selected} loop={route.isLoop} onSelect={(id) => {
          setSelected(id);
          document.getElementById("place-" + id)?.scrollIntoView({ block: "nearest" });
        }} />
        <GuideExtras route={route} />
      </div>
      <ol className="space-y-3">
        {places.map((place, index) => <li id={"place-" + place.id} key={place.id}
          className={`flex items-center gap-3 rounded-2xl border bg-white p-3 ${selected === place.id ? "border-orange-500" : "border-navy-900/10"}`}>
          <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full bg-warm-100 text-sm font-bold hover:bg-orange-100"
            aria-label={t("routeOnMap") + " · " + place.name} onClick={() => setSelected(place.id)}>{index + 1}</button>
          <Link className="min-w-0 flex-1" href={place.detailHref}>
            <h3 className="font-semibold">{place.name}</h3>
            <p className="mt-1 line-clamp-2 text-sm leading-5 text-gray-600">{place.shortDescription}</p>
          </Link>
          {place.image ? <Image width={120} height={120} className="size-16 rounded-xl object-cover" alt="" src={place.image} />
            : <MapPin className="mr-3 text-navy-700" size={20} />}
        </li>)}
      </ol>
    </div>}
    {reviewsEnabled && <details>
      <summary className="cursor-pointer py-3 font-semibold">{t("reviews")}</summary>
      <ReviewsTab routeId={route.id} />
    </details>}
  </section>;
}

function ReviewsTab({ routeId }: { routeId: string }) {
  const tReview = useTranslations("reviewPreview");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const form = event.currentTarget;
    const data = new FormData(form);
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        email: data.get("email"),
        rating: Number(data.get("rating")),
        comment: data.get("comment"),
        consent: data.get("consent") === "on",
        website: data.get("website"),
        routeId,
        locale,
      }),
    }).catch(() => null);

    if (response?.ok) {
      form.reset();
      setStatus("success");
    } else {
      setStatus("error");
    }
  }

  return (
    <div>
      <form onSubmit={submitReview} className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h4 className="text-base font-extrabold text-navy-800">{tReview("formTitle")}</h4>
        <p className="mt-1 text-sm leading-6 text-slate-600">{tReview("formDescription")}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold text-navy-800">
            {tReview("name")}
            <input name="name" required maxLength={80} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <label className="text-sm font-semibold text-navy-800">
            {tReview("email")}
            <input name="email" type="email" required maxLength={160} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <label className="text-sm font-semibold text-navy-800 sm:col-span-2">
            {tReview("rating")}
            <select name="rating" defaultValue="5" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal">
              {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating}/5</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold text-navy-800 sm:col-span-2">
            {tReview("comment")}
            <textarea name="comment" required minLength={20} maxLength={1200} rows={5} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal" />
          </label>
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <label className="flex gap-2 text-xs leading-5 text-slate-600 sm:col-span-2">
            <input name="consent" type="checkbox" required className="mt-1" />
            <span>{tReview("consent")}</span>
          </label>
        </div>
        <button disabled={status === "sending"} className="mt-4 rounded-full bg-navy-900 px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
          {status === "sending" ? tReview("sending") : tReview("submit")}
        </button>
        {status === "success" && <p role="status" className="mt-3 text-sm font-semibold text-emerald-700">{tReview("success")}</p>}
        {status === "error" && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{tReview("error")}</p>}
      </form>
    </div>
  );
}
