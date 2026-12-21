"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, LocateFixed, MapPin, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { useRouter } from "@/i18n/navigation";
import { DashboardBack, MemberLink as Link } from "../guide/MemberNavigation";
import { SessionNotice, useAuth } from "@/lib/auth-context";
import { isFreshFix, MAX_GUIDE_ACCURACY } from "@/lib/guide-navigation";
import { nearestTrialStop, type TrialStop } from "@/lib/trial-nearest";
import { loadWalkingNetwork } from "@/lib/use-walking-network";
import { GuideFilm } from "../location/GuideFilm";
import { filmCopy } from "../location/film-copy";
import { guideCopy } from "../location/guide-copy";
import { TicketLink } from "../activiteiten/Tickets";
import { Directions } from "../map/Directions";
import { trialCopy } from "./copy";
import { landmarks } from "./landmarks";
import { loadDestination, saveDestination } from "./trial-destination";

type TrialData = { owner: string; stops: TrialStop[]; unlockedId: string | null };
const register = "/login?next=/trial";
export function TrialWalk() {
  const locale = useLocale() as Locale;
  const { user, isLoading, sessionError } = useAuth();
  const router = useRouter();
  const t = useTranslations("login");
  useEffect(() => {
    if (!isLoading && !sessionError && !user) router.replace(register);
  }, [router, user, isLoading, sessionError]);
  return (
    <div className="walk-wrap py-4 sm:py-8">
      {user && <div className="mx-auto mb-4 max-w-5xl"><DashboardBack /></div>}
      <SessionNotice locale={locale} />
      {!sessionError && (isLoading ? <p role="status">{t("pleaseWait")}</p> : !user
        ? <Link className="walk-button" href={register}>{trialCopy[locale].title}</Link>
        : <Walk key={user.id} owner={user.id} locale={locale} />)}
    </div>
  );
}

function Walk({ owner, locale }: { owner: string; locale: Locale }) {
  const { refreshSession, hasPaid } = useAuth();
  const [data, setData] = useState<TrialData>();
  const [failed, setFailed] = useState(false);
  const [reload, retry] = useState(0);
  const [intro, setIntro] = useState(true);
  const [audio, setAudio] = useState(false);
  const [conflict, setConflict] = useState(false);
  const player = useRef<HTMLDivElement>(null);
  const choicePanel = useRef<HTMLDivElement>(null);
  const [resume, setResume] = useState<string | null>(null);
  const t = trialCopy[locale];
  const labels = filmCopy[locale];
  const guide = guideCopy[locale];
  const login = useTranslations("login");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => { controller.abort(); setFailed(true); }, 15000);
    async function load() {
      const read = () => fetch("/api/trial", { cache: "no-store", signal: controller.signal });
      let response = await read();
      // A transient upstream failure while resuming is safe to retry on GET only.
      if ([502, 503, 504].includes(response.status)) {
        await new Promise(resolve => setTimeout(resolve, 450));
        if (controller.signal.aborted) return;
        response = await read();
      }
      if (response.status === 401) void refreshSession();
      if (!response.ok) throw new Error();
      const result: TrialData = await response.json();
      if (result.owner !== owner) {
        void refreshSession();
        throw new Error();
      }
      if (!result.stops.length || (result.unlockedId && !result.stops.some(s => s.id === result.unlockedId))) throw new Error();
      if (!controller.signal.aborted) {
        setResume(result.unlockedId ? null : loadDestination(window, owner, result.stops));
        setData(result);
        setIntro(!result.unlockedId);
      }
    }
    void load().catch(() => { if (!controller.signal.aborted) setFailed(true); }).finally(() => clearTimeout(timeout));
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [owner, reload, refreshSession]);

  if (failed) return <div role="alert">{guide.error} <button type="button" className="walk-text-link"
    onClick={() => { setFailed(false); retry(reload + 1); }}>{guide.retry}</button></div>;
  if (!data) return <p role="status">{login("pleaseWait")}</p>;
  const saved = data.stops.find(s => s.id === data.unlockedId);
  const film = !intro && saved ? saved : { id: "WELCOME", name: labels.welcome };
  function showStops() {
    const panel = choicePanel.current;
    if (!saved && panel && panel.getBoundingClientRect().top > window.innerHeight * 0.6) {
      panel.scrollIntoView({ block: "start" });
    }
  }
  function showIntro(value: boolean) {
    setIntro(value);
    setAudio(false);
    player.current?.focus({ preventScroll: true });
    player.current?.scrollIntoView({ block: "start" });
  }
  return (
    <div className="mx-auto max-w-5xl text-navy-900">
      <h1 className="mb-2 text-sm font-bold">{t.title} · Leiden</h1>
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr] lg:gap-9">
        <div ref={player} tabIndex={-1} className="min-w-0 scroll-mt-24 outline-none">
          <h2 className="mb-3 font-display text-3xl leading-tight font-semibold sm:text-4xl">{film.name}</h2>
          <GuideFilm key={film.id} id={film.id} name={film.name} autoStart={!audio && !resume} audioOnly={audio} onEnded={showStops} />
          <div className="flex flex-wrap justify-between gap-2">
            {saved && <button className="walk-text-link" onClick={() => showIntro(!intro)}>{intro ? t.back : t.replay}</button>}
            <button type="button" className="min-h-11 text-sm font-bold underline" onClick={() => setAudio(!audio)}>
              {audio ? t.video : guide.audio}
            </button>
          </div>
        </div>
        <div ref={choicePanel} className="min-w-0 scroll-mt-24 rounded-3xl border border-navy-800/10 bg-white p-5 sm:p-7">
          {saved ? <>
            {conflict && <p role="status" className="mb-3">{t.switch}</p>}
            <p className="mb-1 flex items-center gap-2 text-sm font-bold"><MapPin size={16} aria-hidden />{t.saved}</p>
            <h2 className="mb-3 font-display text-2xl font-semibold">{saved.name}</h2>
            <p className="mb-2 leading-relaxed">{landmarks[saved.id]?.[locale]}</p>
            <Directions place={saved} locale={locale} compact />
            <TicketLink id={saved.id} />
            <p className="my-4 leading-relaxed">{t.more}</p>
            <Link href={hasPaid ? "/plan" : "/pricing"} className="walk-button w-full">{t.full}<ArrowRight size={17} aria-hidden /></Link>
          </> : <Choose resume={resume} data={data} locale={locale} onOpen={(id, alreadyChosen) => {
            saveDestination(window, owner, null);
            setResume(null);
            setConflict(alreadyChosen);
            setData({ ...data, unlockedId: id });
            showIntro(false);
          }} />}
        </div>
      </div>
      <DashboardBack className="mt-5 w-full sm:w-auto" />
      <div className="mt-7 border-t border-navy-800/15 pt-5">
        <h2 className="font-display text-2xl font-semibold">{t.plan}</h2>
        <div className="flex flex-wrap gap-x-6">
          <Link className="walk-text-link" href="/blog/leiden-with-children">{t.tips}<ArrowRight size={16} aria-hidden /></Link>
          <Link className="walk-text-link" href="/blog/leiden-market-days-schaapsvishandel">{t.food}<ArrowRight size={16} aria-hidden /></Link>
        </div>
      </div>
    </div>
  );
}

function Choose({ data, locale, resume, onOpen }: { data: TrialData; resume: string | null; locale: Locale; onOpen: (id: string, conflict: boolean) => void }) {
  const t = trialCopy[locale];
  const { refreshSession, hasPaid } = useAuth();
  const [stop, setStop] = useState(() => data.stops.find(s => s.id === (resume ?? "L001")) ?? data.stops[0]);
  const [finding, setFinding] = useState(false);
  const [hint, setHint] = useState("");
  const [suggested, setSuggested] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [failed, setFailed] = useState(false);
  const generation = useRef(0);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (resume) title.current?.scrollIntoView({ block: "start" });
  }, [resume]);

  function showChoice() {
    if (window.matchMedia("(max-width: 1023px)").matches) {
      title.current?.scrollIntoView({ block: "start" });
    }
  }

  function locate() {
    setSuggested(false);
    showChoice();
    if (!navigator.geolocation) { setHint(t.failed); return; }
    const job = ++generation.current;
    setFinding(true);
    setHint("");
    const failure = () => {
      if (job === generation.current) { setFinding(false); setHint(t.failed); }
    };
    navigator.geolocation.getCurrentPosition(async ({ coords, timestamp }) => {
      if (job !== generation.current) return;
      const origin = { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy, timestamp };
      if (!isFreshFix(origin) || origin.accuracy > MAX_GUIDE_ACCURACY) return failure();
      const graph = await Promise.race([
        loadWalkingNetwork().catch(() => undefined),
        new Promise<undefined>(resolve => setTimeout(resolve, 3500)),
      ]);
      if (job !== generation.current) return;
      const choice = nearestTrialStop(data.stops, origin, graph);
      setFinding(false);
      if (!choice) return failure();
      if (choice.meters > 5000) { setHint(t.far); return; }
      setStop(choice.stop);
      saveDestination(window, data.owner, choice.stop.id);
      setSuggested(true);
      setHint(choice.meters < 35 ? t.here : "≈ " + Math.round(choice.meters / 10) * 10 + " m " + (choice.onFoot ? t.meters : t.direct));
    }, failure, { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 });
  }

  async function arrive() {
    ++generation.current;
    setClaiming(true);
    setFailed(false);
    try {
      const response = await fetch("/api/trial", {
        method: "POST", signal: AbortSignal.timeout(15000), headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner: data.owner, id: stop.id }),
      });
      if (response.status === 401 || response.status === 403) void refreshSession();
      if (!response.ok && response.status !== 409) throw new Error();
      const { unlockedId } = await response.json();
      if (!data.stops.some(s => s.id === unlockedId)) throw new Error();
      onOpen(unlockedId, response.status === 409);
    } catch { setFailed(true); setClaiming(false); }
  }
  return <>
    <h2 ref={title} className="scroll-mt-24 font-display text-2xl font-semibold">{t.walk}</h2>
    <button className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-navy-800 px-3 py-2 text-sm font-bold text-white disabled:opacity-60"
      type="button" disabled={finding || claiming} onClick={locate}>
      <LocateFixed size={18} aria-hidden />{finding ? t.finding : t.locate}
    </button>
    <p className="mt-2 text-center text-sm text-navy-800">{t.local}</p>
    <label className="mt-5 block text-sm font-semibold">
      {suggested ? t.suggested : t.choose}
      <select value={stop.id} disabled={claiming} onChange={event => {
        ++generation.current;
        setFinding(false);
        setSuggested(false);
        setHint("");
        saveDestination(window, data.owner, event.target.value);
        setStop(data.stops.find(s => s.id === event.target.value)!);
      }} className="mt-1 mb-2 block min-h-12 w-full rounded-xl border border-navy-800/30 bg-white px-2 text-base font-bold">
        {data.stops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </label>
    <p role="status" className="mb-2 text-sm font-bold">{hint}</p>
    <p className="mb-2 text-sm leading-relaxed" aria-live="polite">{landmarks[stop.id]?.[locale]}</p>
    <div onClickCapture={() => saveDestination(window, data.owner, stop.id)}>
      <Directions place={stop} locale={locale} compact />
    </div>
    {!hasPaid && <p className="my-4 text-sm leading-relaxed">{t.note}</p>}
    {failed && <p role="alert" className="mb-3 text-sm">{guideCopy[locale].error}</p>}
    <button type="button" className="walk-button w-full" disabled={claiming || finding} onClick={arrive}>
      <Play size={16} fill="currentColor" aria-hidden />{t.arrived}
    </button>
  </>;
}
