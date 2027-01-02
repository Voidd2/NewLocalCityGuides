"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { Fragment } from "react";
import { SessionNotice, useAuth } from "@/lib/auth-context";
import { GuideGate } from "@/components/guide/GuideGate";

// A second UI boundary for sign-out and revoked sessions in an already open tab.
// The server checks authorization before rendering any protected children.
export function PaywallGuard({ children }: { children: React.ReactNode }) {
  const { user, hasGuide, isLoading, isLoggingOut, sessionError, logoutFailed } = useAuth();
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  if (isLoading || isLoggingOut) {
    return <div role="status" className="flex items-center justify-center min-h-[40vh]">{t("loading")}</div>;
  }
  if (sessionError || logoutFailed) return <SessionNotice locale={locale} retryLogout />;
  if (!user || !hasGuide) return <GuideGate />;
  return <Fragment key={user.id}>{children}</Fragment>;
}
