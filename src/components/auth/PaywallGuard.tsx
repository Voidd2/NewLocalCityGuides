"use client";

import { useTranslations } from "next-intl";
import { Fragment } from "react";
import { Link } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";

export function PaywallGuard({ children }: { children: React.ReactNode }) {
  const { user, hasPaid, isLoggedIn, isLoading } = useAuth();
  const t = useTranslations("paywall");
  const tCommon = useTranslations("common");
  const sample = useTranslations("sample");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-pulse text-gray-400">{tCommon("loading")}</div>
      </div>
    );
  }

  if (!isLoggedIn || !hasPaid) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center max-w-md mx-auto">
          <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12 text-navy-800 mx-auto mb-3" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
          <h2 className="text-lg font-bold text-navy-800 mb-2">
            {!isLoggedIn ? t("loginTitle") : t("buyTitle")}
          </h2>
          <p className="text-sm text-gray-600 mb-6">
            {!isLoggedIn ? t("loginDesc") : t("buyDesc")}
          </p>
          <div className="flex flex-col items-center gap-2">
            <Link href={!isLoggedIn ? "/login" : "/sample"} className="walk-button">
              {!isLoggedIn ? t("loginButton") : sample("try")}
            </Link>
            <Link href={!isLoggedIn ? "/sample" : "/pricing"} className="walk-text-link">
              {!isLoggedIn ? sample("try") : tCommon("viewPricing")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <Fragment key={user?.id}>{children}</Fragment>;
}
