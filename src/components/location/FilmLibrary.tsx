"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, Headphones, Play } from "lucide-react";
import { useFilmLocale } from "./use-film-locale";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { publishedVideos } from "@/data/published-videos";
import { GuideFilm, filmDuration } from "./GuideFilm";
import { filmCopy } from "./film-copy";

type Film = { id: string; name: string; thumbnail: string };

export function FilmLibrary({ films, initial }: { films: Film[]; initial: string }) {
  const locale = useFilmLocale();
  const t = filmCopy[locale];
  const { isLoggedIn, sessionError, hasGuide, savedLanguage } = useAuth();
  // The page keys the library by film. Only start on an explicit mode switch.
  const [mode, setMode] = useState<"audio" | "video" | null>(null);
  const current = films.find(item => item.id === initial) ?? films[0];
  const listen = mode === "audio";
  if (!isLoggedIn || sessionError) return null;
  const title = current.id === "WELCOME" ? t.welcome : current.name;
  return (
    <div lang={locale} className="walk-wrap grid items-start gap-6 py-6 text-navy-900 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)] lg:gap-12 lg:py-12">
      <section className="min-w-0 lg:sticky lg:top-24">
        <p className="walk-label">{t.title}</p>
        <h1 className="mt-2 mb-4 font-display text-[clamp(1.75rem,9vw,2.25rem)] leading-tight tracking-tight md:text-5xl">{title}</h1>
        {listen && <Image src={publishedVideos[current.id]!.poster} alt="" width={800} height={450}
          className="mb-4 aspect-video w-full rounded-2xl object-cover" unoptimized />}
        <GuideFilm key={current.id} id={current.id} name={title} audioOnly={listen} autoStart={mode !== null} />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-navy-900/10 pt-2">
          <button onClick={() => setMode(listen ? "video" : "audio")} type="button"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-navy-900 px-5 text-sm font-bold text-white">
            {listen ? <Play aria-hidden size={16}/> : <Headphones aria-hidden size={16}/>}
            {listen ? "Video" : t.listen}
          </button>
          {hasGuide && <Link locale={savedLanguage ?? undefined} href={current.id === "WELCOME" ? "/plan" : "/plan?start=" + current.id}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-bold">
            {current.id === "WELCOME" ? t.intro : t.start} <ArrowRight size={16} aria-hidden />
          </Link>}
        </div>
      </section>
      <section>
        <h2 className="mb-3 font-display text-2xl">{hasGuide ? t.list : t.preview} <span className="ml-1 font-sans text-sm font-semibold">({films.length})</span></h2>
        <ul className="space-y-1">
          {films.map(({ id, name, thumbnail }) => {
            const film = publishedVideos[id]!;
            const active = id === current.id;
            return (
              <li key={id}>
                <Link locale={savedLanguage ?? undefined} href={id === "WELCOME" ? "/films" : "/films?film=" + id}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-16 items-center gap-3 rounded-2xl p-2 text-sm font-bold transition ${active ? "bg-[#e4ede3]" : "hover:bg-warm-100"}`}>
                  <Image loading="lazy" src={thumbnail} width={96} height={54} alt=""
                    className="aspect-video w-[25%] max-w-24 rounded-[10px] object-cover" />
                  <span className="min-w-0 flex-1">{id === "WELCOME" ? t.welcome : name}</span>
                  <span className="font-medium tabular-nums">{filmDuration(film.durationSeconds)}</span>
                  <Play className="mr-1" size={14} fill={active ? "currentColor" : "none"} aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
        {!hasGuide && <Link href="/pricing" className="walk-text-link mt-5">{t.upgrade} <ArrowRight size={16} aria-hidden /></Link>}
      </section>
    </div>
  );
}
