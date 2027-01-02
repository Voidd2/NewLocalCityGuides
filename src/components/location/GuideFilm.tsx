"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { ChevronDown, Headphones, Play, Subtitles } from "lucide-react";
import { locales, type Locale } from "@/i18n/config";
import { publishedVideos } from "@/data/published-videos";
import { isLocationVideoPublished } from "@/data/video-status";
import { useAuth } from "@/lib/auth-context";
import { FilmSummary } from "./FilmSummary";
import { BetaFeedback } from "../feedback/BetaFeedback";
import { captionText } from "./film-captions";
import { createFilmProgress } from "./film-progress";
import { guideCopy } from "./guide-copy";
import { filmCopy } from "./film-copy";
import { useFilmLocale } from "./use-film-locale";

const labels = {
  nl: { captions: "Ondertiteling", off: "Uit", voice: "Engelse stem", failed: "Ondertitels niet beschikbaar.", noText: "De Engelse tekst is niet beschikbaar." },
  en: { captions: "Subtitles", off: "Off", voice: "English audio", failed: "Subtitles unavailable.", noText: "English transcript unavailable." },
  de: { captions: "Untertitel", off: "Aus", voice: "Englischer Ton", failed: "Keine Untertitel verfügbar.", noText: "Der englische Text ist nicht verfügbar." },
};
const languages = { nl: "Nederlands", en: "English", de: "Deutsch" };

const relief = {
  nl: {
    question: "Wie bevrijdde Leiden in 1574?",
    flood: "Willem van Oranje liet dijkwerkers gaten in de dijken graven. De Watergeuzen, opstandelingen die tegen de Spaanse koning vochten, staken onderweg nog meer dijken door. Pas toen de wind het water over de velden stuwde, konden hun schepen verder.",
    rescue: "De Spaanse troepen trokken zich terug. Op 3 oktober 1574 voeren de Watergeuzen onder admiraal Louis Boisot via de Vliet Leiden binnen. Ze brachten haring en wittebrood voor de uitgehongerde inwoners.",
  },
  en: {
    question: "Who rescued Leiden in 1574?",
    flood: "William of Orange ordered workers to cut openings in the dikes. The Sea Beggars, sailors fighting against the Spanish king, cut through more dikes along the way. Their boats could only get through once the wind drove enough water across the fields.",
    rescue: "The Spanish troops withdrew. On 3 October 1574, Admiral Louis Boisot led the Sea Beggars into Leiden along the Vliet. They brought herring and white bread for the starving townspeople.",
  },
  de: {
    question: "Wer befreite Leiden 1574?",
    flood: "Auf Befehl Wilhelms von Oranien öffneten Arbeiter die Deiche. Die Wassergeusen, Seeleute im Kampf gegen den spanischen König, durchstachen unterwegs weitere Deiche. Erst als der Wind genug Wasser über die Felder trieb, konnten ihre Schiffe weiterfahren.",
    rescue: "Die spanischen Truppen zogen sich zurück. Am 3. Oktober 1574 führte Admiral Louis Boisot die Wassergeusen über die Vliet nach Leiden. Sie brachten Hering und Weißbrot für die hungernde Bevölkerung.",
  },
};

export function filmDuration(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

type FilmProps = { id: string; name: string; audioOnly?: boolean; autoStart?: boolean; onEnded?: () => void };

export function GuideFilm({ id, name, audioOnly = false, autoStart = false, onEnded }: FilmProps) {
  const locale = useFilmLocale();
  const { user, sessionError, hasGuide } = useAuth();
  if (!isLocationVideoPublished(id)) return null;
  return (
    <>
      <FilmPlayer key={user?.id + ":" + id} id={id} name={name} audioOnly={audioOnly} autoStart={autoStart}
        onEnded={onEnded} locale={locale} />
      {id === "WELCOME" && user && !sessionError && (
        <details lang={locale} className="mt-2 max-w-prose text-navy-900">
          <summary className="min-h-11 cursor-pointer py-3 font-semibold">{relief[locale].question}</summary>
          <p className="leading-relaxed">{relief[locale].flood}</p>
          <p className="mt-2 mb-4 leading-relaxed">{relief[locale].rescue}</p>
        </details>
      )}
      {id !== "WELCOME" && user && !sessionError && (
        <FilmSummary key={[id, locale, user.id, hasGuide].join("-")} id={id} locale={locale} owner={user.id} />
      )}
      {user && !sessionError && <BetaFeedback context="film" filmId={id} locale={locale} />}
    </>
  );
}

function FilmPlayer(props: FilmProps & { locale: Locale }) {
  const { saveLanguage } = useAuth();
  const [progress] = useState(createFilmProgress);
  const [captionsOff, setCaptionsOff] = useState(false);
  const [saveError, setSaveError] = useState<Locale | null>(null);
  const selection = useRef(0);

  async function choose(language: Locale | "off") {
    // Off only hides this film's captions. It is not a language preference.
    setCaptionsOff(language === "off");
    if (language === "off") return;
    const request = ++selection.current;
    setSaveError(null);
    const saved = await saveLanguage(language).catch(() => false);
    if (!saved && request === selection.current) setSaveError(language);
  }
  return <>
    <Playback {...props} key={props.audioOnly ? "audio" : "video"} progress={progress}
      language={captionsOff ? "off" : props.locale} setLanguage={choose} />
    {saveError === props.locale && <p role="status" lang={props.locale} className="text-sm">
      {filmCopy[props.locale].saveFailed}{" "}
      <button type="button" className="min-h-11 font-bold underline" onClick={() => choose(props.locale)}>
        {guideCopy[props.locale].retry}
      </button>
    </p>}
  </>;
}

function Playback({ id, name, audioOnly, autoStart, onEnded, locale, progress, language, setLanguage }: FilmProps & {
  locale: Locale; progress: ReturnType<typeof createFilmProgress>;
  language: Locale | "off"; setLanguage: (language: Locale | "off") => void;
}) {
  const [failed, setFailed] = useState(false);
  const [line, setLine] = useState("");
  const [started, setStarted] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [missing, setMissing] = useState(false);
  const [trackAttempt, setTrackAttempt] = useState(0);
  const track = useRef<HTMLTrackElement>(null);
  const base = `/api/premium/media/${id}/`;
  const film = publishedVideos[id]!;
  const t = labels[locale];
  const copy = guideCopy[locale];

  const video = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [prompt, setPrompt] = useState<"sound" | "play" | null>(null);
  useEffect(() => {
    const element = audio.current ?? video.current;
    if (!element) return;
    // Re-request playback after a remount. A browser can still require the native play button.
    if (audioOnly && autoStart) void element.play().catch(() => {});
    // Stop the previous stream before continuing on another player.
    return () => element.pause();
  }, [failed, audioOnly, autoStart]);
  useEffect(() => {
    const element = video.current;
    if (!element || !autoStart || failed) return;
    let active = true;
    void element.play().catch(async (error) => {
      if (!active || error?.name !== "NotAllowedError") return;
      element.muted = true;
      try {
        await element.play();
        if (active && element.muted) setPrompt("sound");
      } catch {
        if (active) setPrompt("play");
      }
    });
    return () => { active = false; };
  }, [autoStart, failed]);

  // Let the browser time and parse WebVTT. Keep captions clear of titles in the picture.
  // Native fullscreen players take over rendering when the separate strip is out of view.
  useEffect(() => {
    const element = track.current;
    const media = element?.parentElement;
    if (!element || !media || !element.track) return;
    const text = element.track;
    const read = () => {
      if (!audioOnly) setLine(text.mode === "hidden" ? captionText(text.activeCues) : "");
    };
    const mode = (event?: Event) => {
      const fullscreen = document.fullscreenElement === media || event?.type === "webkitbeginfullscreen";
      text.mode = fullscreen && !audioOnly ? "showing" : "hidden";
      read();
    };
    // The native track error does not bubble to React's delegated handler.
    const unavailable = () => {
      setMissing(true);
      setTranscript("");
      setLine("");
    };
    const loaded = () => {
      const contents = captionText(text.cues);
      if (!contents) return unavailable();
      setMissing(false);
      if (audioOnly) setTranscript(contents);
      read();
    };
    element.addEventListener("error", unavailable);
    mode();
    if (element.readyState === 2) loaded();
    if (element.readyState === 3) unavailable();
    element.addEventListener("load", loaded);
    text.addEventListener("cuechange", read);
    document.addEventListener("fullscreenchange", mode);
    media.addEventListener("webkitbeginfullscreen", mode);
    media.addEventListener("webkitendfullscreen", mode);
    return () => {
      element.removeEventListener("error", unavailable);
      element.removeEventListener("load", loaded);
      text.removeEventListener("cuechange", read);
      document.removeEventListener("fullscreenchange", mode);
      media.removeEventListener("webkitbeginfullscreen", mode);
      media.removeEventListener("webkitendfullscreen", mode);
    };
  }, [audioOnly, language, failed, trackAttempt]);

  if (failed) return (
    <div role="alert" className="space-y-2 rounded-2xl bg-warm-100 p-4">
      <p>{copy.error}</p>
      <button type="button" className="min-h-11 font-bold underline" onClick={() => {
        setFailed(false);
        setStarted(false);
        setPrompt(null);
        setLine("");
        setMissing(false);
      }}>{copy.retry}</button>
    </div>
  );
  const mediaEvents = {
    onTimeUpdate: (event: SyntheticEvent<HTMLMediaElement>) => progress.remember(event.currentTarget),
    onLoadedMetadata: (event: SyntheticEvent<HTMLMediaElement>) => progress.restore(event.currentTarget),
    onEnded: () => { progress.reset(); setPrompt(null); onEnded?.(); },
    // A failed caption track should never replace a playable film with an error.
    onError: (event: SyntheticEvent<HTMLMediaElement>) => {
      if (event.target === event.currentTarget) setFailed(true);
    },
  };
  const trackNotice = <div role="status" className="text-sm">
    {audioOnly ? t.noText : t.failed}{" "}
    <button type="button" className="min-h-11 font-bold underline" onClick={() => {
      setMissing(false);
      setTrackAttempt(n => n + 1);
    }}>{copy.retry}</button>
  </div>;

  if (audioOnly) return (
    <div lang={locale}>
      <audio ref={audio} data-guide-playback="" controls autoPlay={autoStart} {...mediaEvents} preload="none" className="w-full" aria-label={name + " · " + copy.audio}
        src={base + "audio-en.mp3"}>
        <track key={trackAttempt} kind="captions" src={base + "en.vtt"} label="English" srcLang="en" ref={track} />
      </audio>
      {missing ? trackNotice : transcript && (
        <details className="mt-2">
          <summary className="cursor-pointer py-3 font-bold">{copy.transcript}</summary>
          <p lang="en" className="leading-8">{transcript}</p>
        </details>
      )}
    </div>
  );
  return (
    <div lang={locale}>
      <div className="overflow-hidden rounded-2xl bg-navy-900 text-white">
        <video ref={video} data-guide-playback="" {...mediaEvents} playsInline controls preload="none" className="block aspect-video w-full"
          onPlay={event => { setStarted(true); if (!event.currentTarget.muted) setPrompt(null); }}
          onVolumeChange={event => { if (!event.currentTarget.muted) setPrompt(null); }}
          poster={film.poster} src={base + "video.mp4"} aria-label={name}>
          {language !== "off" && <track key={language + trackAttempt} ref={track} kind="captions" label={languages[language]}
            src={base + language + ".vtt"} srcLang={language} />}
        </video>
        {language !== "off" && <div lang={missing ? locale : language}
          className="flex min-h-[5.25rem] items-center justify-center px-3 py-2 text-center text-base leading-snug sm:min-h-[4.25rem] sm:text-lg">
          {missing ? trackNotice : line || (!started && <span aria-hidden="true" className="text-sm text-white/85">{name} · {filmDuration(film.durationSeconds)}</span>)}
        </div>}
      </div>
      {prompt && <button className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-orange-300 font-bold text-navy-900"
        onClick={() => {
          const element = video.current;
          if (!element) return;
          element.muted = false;
          void element.play().catch(() => setPrompt("play"));
        }} type="button">
        <Play size={16} aria-hidden />
        {prompt === "play" ? { nl: "Film afspelen", en: "Play film", de: "Film abspielen" }[locale]
          : { nl: "Geluid aan", en: "Turn on sound", de: "Ton einschalten" }[locale]}
      </button>}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-sm font-semibold text-navy-800">
        <span className="flex items-center gap-1.5"><Headphones size={16} aria-hidden />{t.voice}</span>
        <label className="flex items-center gap-1">
          <Subtitles size={18} aria-hidden />
          <select aria-label={t.captions} className="min-h-11 cursor-pointer bg-transparent px-1" value={language}
            onChange={(event) => {
              setLine("");
              setMissing(false);
              setLanguage(event.target.value as Locale | "off");
            }}>
            {locales.map(lang => <option value={lang} key={lang}>{languages[lang]}</option>)}
            <option value="off">{t.off}</option>
          </select>
        </label>
      </div>
    </div>
  );
}

// Only mount a player after an explicit request. Closing it also stops audio.
export function FilmOffer({ id = "WELCOME", name }: { id?: string; name?: string }) {
  const locale = useFilmLocale();
  const [open, setOpen] = useState(false);
  const film = publishedVideos[id];
  if (!film) return null;
  const title = name ?? filmCopy[locale].welcome;
  return (
    <div lang={locale} className="mb-4 max-w-xl rounded-2xl border border-navy-800/15 bg-white text-navy-900">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm font-bold">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy-900 text-white">
          <Play size={16} fill="currentColor" aria-hidden />
        </span>
        <span className="flex-1">{name ? filmCopy[locale].watch : title}</span>
        <span className="font-medium tabular-nums">{filmDuration(film.durationSeconds)}</span>
        <ChevronDown size={18} className={open ? "rotate-180" : ""} aria-hidden />
      </button>
      {open && <div className="px-2 pb-1"><GuideFilm id={id} name={title} autoStart /></div>}
    </div>
  );
}
