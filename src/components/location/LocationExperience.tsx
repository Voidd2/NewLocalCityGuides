"use client";

import { SeenButton } from "./SeenButton";
import { TicketPanel } from "@/components/activiteiten/Tickets";
import { Directions } from "@/components/map/Directions";
import { useEffect, useState } from "react";
import { archivalImages } from "@/data/archival-images";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useFilmLocale } from "./use-film-locale";
import { filmCopy } from "./film-copy";
import { Link } from "@/i18n/navigation";
import { GuideFilm, filmDuration } from "./GuideFilm";
import type { Locale } from "@/i18n/config";
import type { LocationData } from "@/data/locations";
import type { comparisonFor, playerFor } from "./display-media";
import { parseStoryText } from "@/lib/story-format";
import { resumeWalkHref } from "@/lib/active-walk";
import { BeforeAfterSlider } from "@/components/story/BeforeAfterSlider";
import { guideCopy } from "./guide-copy";

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-navy-700";
const secondary =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-navy-800/20 bg-white px-6 py-3 text-sm font-bold text-navy-800 hover:border-navy-800";

type View = "arrival" | "choices" | "audio" | "story" | "video";
type GuideLocation = Pick<LocationData, "id" | "name" | "image" | "coords"> & {
  comparison: ReturnType<typeof comparisonFor>;
  player: ReturnType<typeof playerFor>;
};
type Props = { location: GuideLocation; intro: LocationData["shortDescriptionLocalized"]; details: string; hasStory: boolean };

function Story({ text, location, locale }: { text: string; location: GuideLocation; locale: Locale }) {
  const { sections, facts, sources } = parseStoryText(text);
  const media = location.comparison;
  const copy = guideCopy[locale];
  return (
    <article className="space-y-7 break-words leading-8 text-navy-900">
      {media && <BeforeAfterSlider {...media} locale={locale} />}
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

function GuideText({ location, locale }: { location: GuideLocation; locale: Locale }) {
  const copy = guideCopy[locale];
  const loading = useTranslations("common");
  const [text, setText] = useState("");
  const [error, setError] = useState<"expired" | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort("timeout"), 15000);
    let active = true;
    const query = "locale=" + locale;
    fetch(`/api/premium/stories/${location.id}?${query}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          if (active) setError("expired");
          return;
        }
        if (!response.ok) throw new Error();
        const body = await response.json();
        if (active) setText(body.readingText);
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
  }, [attempt, locale, location.id]);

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
  return <Story text={text} location={location} locale={locale} />;
}

export function LocationExperience({ location, intro, details, hasStory }: Props) {
  const locale = useFilmLocale();
  const t = filmCopy[locale];
  const copy = guideCopy[locale];
  const search = useSearchParams();
  const origin = search.get("back") ?? "";
  const fromSavedRoute = /^\/my-routes\/[a-zA-Z0-9-]{1,80}$/.test(origin);
  const back = fromSavedRoute ? origin : origin === "/plan" ? resumeWalkHref : null;
  const video = Boolean(location.player);
  const walk = useTranslations("walk");
  const [view, setView] = useState<View>(() => {
    if (search.get("view") === "story" && hasStory) return "story";
    if (!fromSavedRoute) return "arrival";
    if (search.get("view") === "video" && video) return "video";
    return "choices";
  });

  const [playRequested, setPlayRequested] = useState(false);
  function open(next: View) {
    setPlayRequested(next === "video" || next === "audio");
    setView(next);
    window.scrollTo({ top: 0 });
  }

  return (
    <section lang={locale} className="mx-auto max-w-3xl px-5 pb-12 pt-5 text-navy-900 md:pt-8">
      <Link
        href={back ?? details}
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
      >
        <span aria-hidden="true">←</span>
        {back ? copy.back : copy.stop}
      </Link>
      {location.image && (view === "choices" || view === "arrival") && (
        <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-[20px] bg-warm-100">
          <Image
            alt={location.name}
            src={location.image}
            fill
            preload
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
          <p className="mb-5 text-base leading-7 text-navy-800/80">{intro[locale]}</p>
          {view === "arrival" && (hasStory || video) ? (
            <>
              <p className="mb-4 text-sm">{copy.arrival}</p>
              <button className={primary + " w-full"} onClick={() => open("choices")}>
                {t.arrived}
              </button>
            </>
          ) : (
            <div className="grid gap-3">
              {video && (
                <button className={primary} onClick={() => open("video")}>
                  {t.watch} · {filmDuration(location.player!.durationSeconds)}
                </button>
              )}
              {hasStory && (
                <button className={video ? secondary : primary} onClick={() => open("story")}>
                  {t.read}
                </button>
              )}
              {video && (
                <button className={secondary} onClick={() => open("audio")}>
                  {copy.audio}
                </button>
              )}
              {!video && !hasStory && <p>{copy.unavailable}</p>}
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 text-sm font-semibold">
            <Directions place={location} locale={locale} />
            <SeenButton id={location.id} locale={locale}/>
            <Link className="flex min-h-11 items-center underline underline-offset-4" href={details}>
              {t.info}
            </Link>
          </div>
        </>
      ) : (
        <div className="mt-6 space-y-6">
          {view === "story" ? (
            <GuideText key={locale} location={location} locale={locale} />
          ) : (
            <GuideFilm key={view} id={location.id} name={location.name} audioOnly={view === "audio"} autoStart={playRequested} />
          )}
          <div className="flex flex-wrap gap-3">
            {back && (
              <Link href={back} className={primary}>
                {copy.back} →
              </Link>
            )}
            <button className={secondary} onClick={() => open("choices")}>
              {t.choices}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
