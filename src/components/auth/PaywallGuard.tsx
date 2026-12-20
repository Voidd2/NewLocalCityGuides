"use client";

import { useTranslations } from "next-intl";
import { Fragment } from "react";
import { useAuth } from "@/lib/auth-context";
import { GuideGate } from "@/components/guide/GuideGate";

// A second UI boundary for sign-out and revoked sessions in an already open tab.
// The server checks authorization before rendering any protected children.
export function PaywallGuard({ children }: { children: React.ReactNode }) {
  const { user, hasPaid, isLoading, isLoggingOut, sessionError } = useAuth();
  const t = useTranslations("common");
  if (isLoading || isLoggingOut) {
    return <div role="status" className="flex items-center justify-center min-h-[40vh]">{t("loading")}</div>;
  }
  if (!user || !hasPaid || sessionError) return <GuideGate />;
  return <Fragment key={user.id}>{children}</Fragment>;
}
