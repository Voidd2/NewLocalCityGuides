"use client";

import Image from "next/image";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/config";
import { usePathname } from "@/i18n/navigation";
import { DashboardBack, MemberLink as Link } from "./MemberNavigation";
import { SessionNotice, useAuth } from "@/lib/auth-context";
import { guideCopy } from "../location/guide-copy";
import { trialEntry } from "./trial-entry";
import styles from "./GuideGate.module.css";

export function GuideGate({ start, compact = false }: { start?: string; compact?: boolean }) {
  const t = useTranslations();
  const { isLoggedIn, hasGuide, sessionError } = useAuth();
  const trial = trialEntry(isLoggedIn);
  const locale = useLocale() as Locale;
  const path = usePathname();
  const next = path + (start ? "?start=" + start : "");
  const Heading = compact ? "h2" : "h1";
  // The compact panel is the public alternative on a route preview.
  if (sessionError && (isLoggedIn || !compact)) return <SessionNotice locale={locale} />;
  // A stale or incomplete server response can arrive across a login or outage.
  // Never offer a second purchase, or render the protected data on the client.
  if (hasGuide) return <div className="walk-wrap py-8">
    <DashboardBack />
    <p className="mt-4" role="alert">{guideCopy[locale].error}</p>
    <button className="walk-text-link underline" onClick={() => window.location.reload()}>{guideCopy[locale].retry}</button>
  </div>;

  return (
    <section className={compact ? styles.inline : "walk-wrap " + styles.gate} data-guide-gate="">
      {!compact && (
        <div className={styles.banner}>
          <Image src="/images/leiden/koornbrug.webp" preload fill sizes="(max-width:760px) 90vw, 40vw" alt="" />
        </div>
      )}
      <div className={styles.copy}>
        <div className={styles.label}><LockKeyhole size={16} />{t("nav.cityGuide")}</div>
        <Heading>{t("guideGate.title")}</Heading>
        <p>{t(trial.films ? "guideGate.description" : "guideGate.sales")}</p>
        <div className={styles.actions}>
          <Link className="walk-button" href={trial.href}>
            {t(trial.label)}<ArrowRight size={18} />
          </Link>
          {!isLoggedIn && (
            <Link href={"/login?next=" + encodeURIComponent(next)} className="walk-text-link">
              {t("guideGate.login")}
            </Link>
          )}
        </div>
        <div className={styles.note}>
          {trial.films && t("guideGate.sales")}{" "}
          <Link href="/pricing">{t("walk.unlock")}</Link>
        </div>
      </div>
    </section>
  );
}
