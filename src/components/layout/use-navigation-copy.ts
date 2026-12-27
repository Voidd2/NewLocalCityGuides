"use client";

import { useEffect, useState } from "react";
import { createTranslator, useLocale, useTranslations } from "next-intl";
import { useAuth } from "@/lib/auth-context";
import type { Locale } from "@/i18n/config";

// Changing subtitles keeps the current page and video mounted. Update the
// surrounding menus too, without replacing next-intl's route context.
export function useNavigationCopy() {
  const page = useLocale() as Locale;
  const pageText = useTranslations();
  const { user } = useAuth();
  const locale = user?.language ?? page;
  const [copy, setCopy] = useState<{ locale: Locale; t: typeof pageText } | null>(null);

  useEffect(() => {
    if (page === locale || copy?.locale === locale) return;
    let active = true;
    import(`../../../messages/${locale}.json`).then(({ default: messages }) => {
      if (active) setCopy({ locale, t: createTranslator({ locale, messages }) });
    }).catch(() => { /* Keep the page labels available if the connection drops. */ });
    return () => { active = false; };
  }, [page, locale, copy?.locale]);

  const t = locale !== page && copy?.locale === locale ? copy.t : pageText;
  return { locale, t };
}
