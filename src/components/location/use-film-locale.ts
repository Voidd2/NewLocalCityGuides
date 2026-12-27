"use client";

import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/config";
import { useAuth } from "@/lib/auth-context";

// Keep the current player mounted. A locale redirect would restart playback
// and could discard the visitor's trial stop or position in the walk.
export function useFilmLocale(): Locale {
  const pageLocale = useLocale() as Locale;
  const { user } = useAuth();
  return user?.language ?? pageLocale;
}
