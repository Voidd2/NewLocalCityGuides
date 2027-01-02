"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, LocateFixed, MapPin, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFilmLocale } from "../location/use-film-locale";
import type { Locale } from "@/i18n/config";
import { useRouter } from "@/i18n/navigation";
import { DashboardBack, MemberLink as Link } from "../guide/MemberNavigation";
import { trialEntry } from "../guide/trial-entry";
import { SessionNotice, useAuth } from "@/lib/auth-context";
import type { TrialStop } from "@/lib/trial-nearest";
import { loadWalkingNetwork } from "@/lib/use-walking-network";
import { GuideFilm } from "../location/GuideFilm";
import { filmCopy } from "../location/film-copy";
import { guideCopy } from "../location/guide-copy";
import { AdvanceTickets } from "../activiteiten/AdvanceTickets";
import { Directions } from "../map/Directions";
import { formatGuidePrice } from "../../lib/product";
import { trialCopy } from "./copy";
import { findTrialStop } from "./find-trial-stop";
import { confirmTrialStop } from "./confirm-trial-stop";
import { landmarks } from "./landmarks";
import { loadDestination, saveDestination } from "./trial-destination";

type TrialData = { owner: string; stops: TrialStop[]; unlockedId: string | null };
export function TrialWalk() {
  const locale = useFilmLocale();
  const { user, isLoading, isLoggingOut, logoutFailed, sessionError } = useAuth();
  const router = useRouter();
  const t = useTranslations("login");
  const labels = useTranslations();
  const entry = trialEntry(!!user);
  useEffect(() => {
    if (!isLoading && !isLoggingOut && !logoutFailed && !sessionError && (!entry.films || !user)) router.replace(entry.href);
  }, [router, user, isLoading, isLoggingOut, logoutFailed, sessionError, entry.films, entry.href]);
  if (isLoading || isLoggingOut) return <p role="status" className="walk-wrap py-4">{t("pleaseWait")}</p>;
  return (
    <div lang={locale} className="walk-wrap py-4 sm:py-8">
      {user && <div className="mx-auto mb-4 max-w-5xl"><DashboardBack /></div>}
      <SessionNotice locale={locale} retryLogout />
      {!sessionError && !logoutFailed && (!user || !entry.films
        ? <Link className="walk-button" href={entry.href}>{labels(entry.label)}</Link>
        : <Walk key={user.id} owner={user.id} locale={locale} />)}
    </div>
  );
}

export function TrialGuideLink({ locale, hasGuide }: { locale: Locale; hasGuide: boolean }) {
  const t = trialCopy[locale];
  return <div className="my-4 space-y-3">
    <p className="leading-relaxed">{t.more}</p>
    {!hasGuide && <p className="text-sm font-semibold">{t.price(formatGuidePrice(locale))}</p>}
    <Link href={hasGuide ? "/plan" : "/pricing"} className="walk-button w-full text-center">
      {hasGuide ? t.startWalk : t.full}<ArrowRight size={17} className="shrink-0" aria-hidden />
    </Link>
  </div>;
}

function Walk({ owner, locale }: { owner: string; locale: Locale }) {
  const { refreshSession, hasGuide } = useAuth();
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
  function showPlayer() {
    player.current?.focus({ preventScroll: true });
    player.current?.scrollIntoView({ block: "start" });
  }
  function showIntro(value: boolean) {
    setIntro(value);
    setAudio(false);
    showPlayer();
  }
  return (
    <div className="mx-auto max-w-5xl text-navy-900">
      <h1 className="mb-2 text-sm font-bold">{t.title} · Leiden</h1>
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr] lg:gap-9">
        <div ref={player} tabIndex={-1} className="min-w-0 scroll-mt-24 outline-none">
          <h2 className="mb-3 font-display text-3xl leading-tight font-semibold sm:text-4xl">{film.name}</h2>
          <GuideFilm key={film.id} id={film.id} name={film.name} autoStart={audio || !resume} audioOnly={audio} onEnded={showStops} />
          <div className="flex flex-wrap justify-between gap-2">
            {saved && <button className="walk-text-link" onClick={() => showIntro(!intro)}>{intro ? t.back : t.replay}</button>}
            <button type="button" className="min-h-11 text-sm font-bold underline" onClick={() => { setAudio(!audio); showPlayer(); }}>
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
            <TrialGuideLink locale={locale} hasGuide={hasGuide} />
            <AdvanceTickets placement="sample" ids={[saved.id]} />
            <Directions place={saved} locale={locale} compact />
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
  const { refreshSession, hasGuide } = useAuth();
  const [stop, setStop] = useState(() => data.stops.find(s => s.id === (resume ?? "L001")) ?? data.stops[0]);
  const [finding, setFinding] = useState(false);
  const [hint, setHint] = useState<"here" | "failed" | "far" | { meters: number; onFoot: boolean } | null>(null);
  const [suggested, setSuggested] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [failed, setFailed] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (resume) title.current?.scrollIntoView({ block: "start" });
    return () => pending.current?.abort();
  }, [resume]);

  function showChoice() {
    if (window.matchMedia("(max-width: 1023px)").matches) {
      title.current?.scrollIntoView({ block: "start" });
    }
  }

  async function locate() {
    pending.current?.abort();
    if (finding) { setFinding(false); return; }
    const request = new AbortController();
    pending.current = request;
    setSuggested(false);
    showChoice();
    setFinding(true);
    setFailed(false);
    setHint(null);
    const choice = await findTrialStop(data.stops, () => navigator.geolocation, loadWalkingNetwork, request.signal)
      .catch(() => undefined);
    if (request.signal.aborted) return;
    setFinding(false);
    if (!choice) { setHint("failed"); return; }
    if (choice.meters > 5000) { setHint("far"); return; }
    setStop(choice.stop);
    saveDestination(window, data.owner, choice.stop.id);
    setSuggested(true);
    setHint(choice.meters < 35 ? "here" : { meters: Math.round(choice.meters / 10) * 10, onFoot: !!choice.onFoot });
  }

  async function arrive() {
    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;
    saveDestination(window, data.owner, stop.id);
    setClaiming(true);
    setFailed(false);
    const result = await confirmTrialStop(data.owner, stop.id, data.stops, request.signal);
    if (request.signal.aborted) return;
    if (typeof result === "object") return onOpen(result.id, result.conflict);
    if (result === "session") void refreshSession();
    setFailed(true);
    setClaiming(false);
  }
  return <>
    <h2 ref={title} className="scroll-mt-24 font-display text-2xl font-semibold">{t.walk}</h2>
    <button className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-navy-800 px-3 py-2 text-sm font-bold text-white disabled:opacity-60"
      type="button" disabled={claiming} onClick={locate}>
      <LocateFixed size={18} aria-hidden />{finding ? t.finding + " " + t.cancel : t.locate}
    </button>
    <p className="mt-2 text-center text-sm text-navy-800">{t.local}</p>
    <label className="mt-5 block text-sm font-semibold">
      {suggested ? t.suggested : t.choose}
      <select value={stop.id} disabled={claiming} onChange={event => {
        pending.current?.abort();
        setFinding(false);
        setFailed(false);
        setSuggested(false);
        setHint(null);
        saveDestination(window, data.owner, event.target.value);
        setStop(data.stops.find(s => s.id === event.target.value)!);
      }} className="mt-1 mb-2 block min-h-12 w-full rounded-xl border border-navy-800/30 bg-white px-2 text-base font-bold">
        {data.stops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </label>
    <p role="status" className="mb-2 text-sm font-bold">
      {typeof hint === "string" ? t[hint] : hint && `≈ ${hint.meters} m ${hint.onFoot ? t.meters : t.direct}`}
    </p>
    <p className="mb-2 text-sm leading-relaxed" aria-live="polite">{landmarks[stop.id]?.[locale]}</p>
    <div inert={finding} className={finding ? "opacity-50" : undefined} onClickCapture={() => saveDestination(window, data.owner, stop.id)}>
      <AdvanceTickets placement="sample" ids={[stop.id]} />
      <Directions place={stop} locale={locale} compact />
    </div>
    {!hasGuide && <p className="my-4 text-sm leading-relaxed">{t.note}</p>}
    {failed && <p role="alert" className="mb-3 text-sm">{t.uncertain}</p>}
    <button type="button" className="walk-button w-full" disabled={claiming || finding} onClick={arrive}>
      <Play size={16} fill="currentColor" aria-hidden />{t.arrived}
    </button>
  </>;
}
