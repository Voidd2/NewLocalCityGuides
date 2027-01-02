"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, LogOut, UserRound } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { Link, useRouter } from "@/i18n/navigation";
import { authFeedback, SessionNotice, useAuth } from "@/lib/auth-context";
import { betaEnabled } from "../../lib/beta";
import styles from "./Account.module.css";

export function AccountShell({ dashboard = false, children }: { dashboard?: boolean; children: ReactNode }) {
  const router = useRouter();
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { user, isLoading, logout, sessionError, isLoggingOut, logoutFailed } = useAuth();
  const leaving = useRef(false);

  useEffect(() => {
    if (!isLoading && !user && !sessionError && !isLoggingOut && !logoutFailed) {
      const feedback = betaEnabled && dashboard && window.location.hash === "#feedback";
      router.replace(leaving.current ? "/" : feedback ? "/login?feedback=1" : "/login");
    }
  }, [isLoading, user, sessionError, isLoggingOut, logoutFailed, router, dashboard]);

  async function handleLogout() {
    if (leaving.current || isLoggingOut) return;
    leaving.current = true;
    if ((await logout()).error) leaving.current = false;
  }

  const signOut = (
    <button type="button" className="walk-text-link" onClick={handleLogout}>
      <LogOut aria-hidden size={17} /> {t("common.logout")}
    </button>
  );
  // The provider can retain the previous user while sign-out is being confirmed.
  if (isLoggingOut || isLoading) {
    return <p role="status" className="p-12 text-center">{isLoggingOut ? authFeedback[locale].signingOut : t("common.loading")}</p>;
  }
  if (logoutFailed || sessionError) {
    return (
      <div className="walk-wrap py-8 text-center">
        <SessionNotice locale={locale} />
        {logoutFailed && signOut}
      </div>
    );
  }
  if (!user) return <p role="status" className="p-12 text-center">{t("common.loading")}</p>;

  return (
    <section className={`walk-wrap ${styles.page} ${dashboard ? "" : styles.account}`} key={user.id}>
      <div className={styles.nav}>
        {dashboard ? (
          <Link href="/account" className="walk-text-link"><UserRound aria-hidden size={17} /> {t("nav.myAccount")}</Link>
        ) : (
          <Link href="/dashboard" className="walk-text-link"><ArrowLeft aria-hidden size={17} /> {t("nav.dashboard")}</Link>
        )}
        {signOut}
      </div>
      <h1>{dashboard ? t("dashboard.welcome", { name: user.name.trim().split(/\s+/)[0] }) : t("account.title")}</h1>
      {children}
    </section>
  );
}
