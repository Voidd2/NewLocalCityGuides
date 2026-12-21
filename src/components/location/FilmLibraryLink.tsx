"use client";

import { ArrowRight, Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { publishedVideos } from "@/data/published-videos";
import { canWatchFilm, isLocationVideoPublished } from "@/data/video-status";
import type { Locale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";

const labels = {
  nl: {
    title: (count: number) => `Bekijk alle ${count} films`,
    preview: "Mijn proefwandeling",
    description: "Engels gesproken, met ondertitels in drie talen.",
  },
  en: {
    title: (count: number) => `Watch all ${count} films`,
    preview: "My trial walk",
    description: "English audio with subtitles in three languages.",
  },
  de: {
    title: (count: number) => `Alle ${count} Filme ansehen`,
    preview: "Mein Probespaziergang",
    description: "Englischer Ton mit Untertiteln in drei Sprachen.",
  },
};

export function FilmLibraryLink({ id }: { id?: string }) {
  const { isLoggedIn, sessionError, hasPaid } = useAuth();
  const locale = useLocale() as Locale;
  const t = useTranslations("location");
  if (!isLoggedIn || sessionError || !isLocationVideoPublished("WELCOME")) return null;

  if (id !== undefined) {
    if (!isLocationVideoPublished(id) || !canWatchFilm(id, hasPaid)) return null;
    return (
      <Link href={`/films?film=${id}`} className="walk-text-link">
        <Play size={16} fill="currentColor" aria-hidden />
        {t("watchVideo")} · {publishedVideos[id]!.durationSeconds} s
      </Link>
    );
  }

  const copy = labels[locale];
  return (
    <Link
      href={hasPaid ? "/films" : "/trial"}
      className="my-4 flex items-center gap-3 rounded-2xl bg-navy-800 p-4 text-white transition-colors hover:bg-navy-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-800 sm:gap-4 sm:p-5"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-orange-300 text-navy-900 sm:size-12">
        <Play className="ml-0.5" size={18} fill="currentColor" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-lg font-bold leading-tight">{hasPaid ? copy.title(Object.keys(publishedVideos).length) : copy.preview}</span>
        <span className="mt-1 block text-sm leading-5 text-white/85">{copy.description}</span>
      </span>
      <ArrowRight className="ml-auto shrink-0" size={20} aria-hidden />
    </Link>
  );
}
