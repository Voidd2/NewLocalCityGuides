"use client";

import { TicketPanel } from "@/components/activiteiten/Tickets";
import { useEffect, useState } from "react";
import { archivalImages } from "@/data/archival-images";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/config";
import type { LocationData } from "@/data/locations";
import { getLocationMediaManifest, isLocationVideoPublished } from "@/data/media-manifest";
import { getStoryMedia } from "@/data/story-media";
import { parseStoryText } from "@/lib/story-format";
import { BeforeAfterSlider } from "@/components/story/BeforeAfterSlider";
import { guideCopy } from "./guide-copy";

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-navy-700";
const secondary =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-navy-800/20 bg-white px-6 py-3 text-sm font-bold text-navy-800 hover:border-navy-800";

type View = "arrival" | "choices" | "audio" | "story" | "video";
type Props = { location: LocationData; intro: string; details: string; hasStory: boolean };

function Story({ text, location, locale }: { text: string; location: LocationData; locale: Locale }) {
  const { sections, facts, sources } = parseStoryText(text);
  const media = getStoryMedia(location.id, location.name);
  const copy = guideCopy[locale];
  return (
    <article className="space-y-7 break-words leading-8 text-navy-900">
      {media.current.src && media.historical.src && (
        <BeforeAfterSlider
          current={media.current}
          historical={media.historical}
          locale={locale}
          isAiImpression={getLocationMediaManifest(location.id)?.historical.rights === "ai-impression"}
        />
      )}
      {sections.map(({ heading, paragraphs }, index) => (
        <section key={index} className="space-y-4">
          {heading && <h2 className="font-display text-3xl leading-tight">{heading}</h2>}
          {paragraphs.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </section>
      ))}
      {facts.length > 0 && (
        <aside className="rounded-2xl bg-warm-100 p-6">
          <h2 className="mb-3 font-display text-2xl">{copy.facts}</h2>
          <ul className="list-disc space-y-3 pl-5 text-sm leading-6">
            {facts.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </aside>
      )}
      <TicketPanel id={location.id} placement="story" />
      {sources.length > 0 && (
        <details className="text-sm leading-6">
          <summary className="cursor-pointer py-3 font-bold">{copy.sources}</summary>
          <ul className="space-y-2">
            {sources.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}

function GuideText({
  location,
  locale,
  transcript = false,
}: {
  location: LocationData;
  locale: Locale;
  transcript?: boolean;
}) {
  const copy = guideCopy[locale];
  const loading = useTranslations("common");
  const [text, setText] = useState("");
  const [error, setError] = useState<"expired" | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort("timeout"), 15000);
    let active = true;
    const query = transcript ? "locale=en&kind=transcript" : "locale=" + locale;
    fetch(`/api/premium/stories/${location.id}?${query}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          if (active) setError("expired");
          return;
        }
        if (!response.ok) throw new Error();
        const body = await response.json();
        if (active) setText(transcript ? body.voiceOver : body.readingText);
      })
      .catch(() => {
        if (active) setError("error");
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [attempt, locale, location.id, transcript]);

  if (error)
    return (
      <div role="alert" className="space-y-4 rounded-2xl bg-warm-100 p-5">
        <p>{copy[error]}</p>
        {error === "expired" ? (
          <Link className={primary} href="/account">
            {copy.guide}
          </Link>
        ) : (
          <button
            className={primary}
            onClick={() => {
              setError(null);
              setAttempt(attempt + 1);
            }}
          >
            {copy.retry}
          </button>
        )}
      </div>
    );
  if (!text) return <p role="status">{loading("loading")}</p>;
  if (transcript)
    return (
      <p lang="en" className="whitespace-pre-line leading-8">
        {text}
      </p>
    );
  return <Story text={text} location={location} locale={locale} />;
}

function Player({ location, locale, video }: { location: LocationData; locale: Locale; video: boolean }) {
  const base = `/api/premium/media/${location.id}/`;
  const manifest = getLocationMediaManifest(location.id);
  const copy = guideCopy[locale];
  const [error, setError] = useState(false);
  if (error)
    return (
      <div role="alert" className="space-y-4 rounded-2xl bg-warm-100 p-5">
        <p>{copy.error}</p>
        <button className={secondary} onClick={() => setError(false)}>
          {copy.retry}
        </button>
      </div>
    );
  if (video)
    return (
      <>
        <video
          className="aspect-video w-full rounded-2xl bg-navy-900"
          src={base + "video.mp4"}
          controls
          playsInline
          preload="metadata"
          poster={manifest?.video.poster ?? undefined}
          aria-label={location.name}
          onError={() => setError(true)}
        >
          {locales.map(
            (language) =>
              manifest?.video.captions[language] === "ready" && (
                <track
                  key={language}
                  kind="captions"
                  src={base + language + ".vtt"}
                  srcLang={language}
                  label={{ nl: "Nederlands", en: "English", de: "Deutsch" }[language]}
                  default={language === locale}
                />
              ),
          )}
        </video>
        {manifest?.video.aiImpression && <p className="mt-3 text-sm text-gray-600">{copy.impression}</p>}
      </>
    );
  return (
    <>
      <audio
        className="w-full"
        controls
        preload="metadata"
        src={base + "audio-en.mp3"}
        aria-label={copy.audio}
        onError={() => setError(true)}
      />
      <details className="mt-5">
        <summary className="cursor-pointer py-3 font-bold text-navy-900">{copy.transcript}</summary>
        <GuideText location={location} locale={locale} transcript />
      </details>
    </>
  );
}

export function LocationExperience({ location, intro, details, hasStory }: Props) {
  const t = useTranslations("location");
  const locale = useLocale() as Locale;
  const copy = guideCopy[locale];
  const search = useSearchParams();
  const back = search.get("back") ?? "";
  const fromRoute = /^\/my-routes\/[a-zA-Z0-9-]{1,80}$/.test(back);
  const video = isLocationVideoPublished(location.id);
  const [audio, setAudio] = useState(false);
  const walk = useTranslations("walk");
  const [view, setView] = useState<View>(() => {
    if (!fromRoute) return "arrival";
    if (search.get("view") === "video" && video) return "video";
    return search.get("view") === "story" && hasStory ? "story" : "choices";
  });
  const destination = location.coords
    ? `${location.coords.lat},${location.coords.lng}`
    : encodeURIComponent(location.name + ", Leiden");
  useEffect(() => {
    if (!location.audioGuide || view !== "choices") return;
    const controller = new AbortController();
    fetch(`/api/premium/media/${location.id}/audio-en.mp3`, {
      method: "HEAD",
      cache: "no-store",
      signal: controller.signal,
    })
      .then((response) => {
        if (!controller.signal.aborted) setAudio(response.ok);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [location, view]);

  function open(next: View) {
    setView(next);
    window.scrollTo({ top: 0 });
  }

  return (
    <section className="mx-auto max-w-3xl px-5 pb-12 pt-5 text-navy-900 md:pt-8">
      <Link
        href={fromRoute ? back : details}
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
      >
        <span aria-hidden="true">←</span>
        {fromRoute ? copy.back : copy.stop}
      </Link>
      {location.image && (view === "choices" || view === "arrival") && (
        <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-[20px] bg-warm-100">
          <Image
            alt={location.name}
            src={location.image}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 728px"
            className="object-cover"
          />
          {archivalImages.has(location.id) && <span className="archive-label">{walk("archive")}</span>}
        </div>
      )}
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-orange-700">{copy.guide}</p>
      <h1 className="my-3 font-display text-4xl leading-tight md:text-5xl">{location.name}</h1>
      {view === "arrival" || view === "choices" ? (
        <>
          <p className="mb-5 text-base leading-7 text-navy-800/80">{intro}</p>
          {view === "arrival" && (hasStory || video || audio) ? (
            <>
              <p className="mb-4 text-sm">{copy.arrival}</p>
              <button className={primary + " w-full"} onClick={() => open("choices")}>
                {t("imHere")}
              </button>
            </>
          ) : (
            <div className="grid gap-3">
              {video && (
                <button className={primary} onClick={() => open("video")}>
                  {t("watchVideo")}
                </button>
              )}
              {hasStory && (
                <button className={video ? secondary : primary} onClick={() => open("story")}>
                  {t("readStory")}
                </button>
              )}
              {audio && (
                <button className={secondary} onClick={() => open("audio")}>
                  {copy.audio}
                </button>
              )}
              {!video && !hasStory && !audio && <p>{copy.unavailable}</p>}
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-x-6 text-sm font-semibold underline underline-offset-4">
            <a
              className="flex min-h-11 items-center"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${destination}`}
            >
              {t("navigateWithGoogleMaps")} ↗
            </a>
            <Link className="flex min-h-11 items-center" href={details}>
              {t("practicalInfo")}
            </Link>
          </div>
        </>
      ) : (
        <div className="mt-6 space-y-6">
          {view === "story" ? (
            <GuideText location={location} locale={locale} />
          ) : (
            <Player key={view} location={location} locale={locale} video={view === "video"} />
          )}
          <div className="flex flex-wrap gap-3">
            {fromRoute && (
              <Link href={back} className={primary}>
                {copy.back} →
              </Link>
            )}
            <button className={secondary} onClick={() => open("choices")}>
              {t("backToChoices")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
