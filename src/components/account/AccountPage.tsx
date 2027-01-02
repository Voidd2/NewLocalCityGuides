"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight, BookOpen, CheckCircle, ChevronRight, FileText, MailMinus, MessageCircle,
  Plus, ShieldCheck, UserRound,
} from "lucide-react";
import { MemberLink as Link } from "../guide/MemberNavigation";
import type { Locale } from "@/i18n/config";
import { useAuth } from "@/lib/auth-context";
import { FilmLibraryLink } from "@/components/location/FilmLibraryLink";
import { isLocationVideoPublished } from "@/data/video-status";
import { AccountShell } from "./AccountShell";
import { TrialSummary } from "./TrialSummary";
import { BetaFeedback } from "../feedback/BetaFeedback";
import { betaEnabled } from "../../lib/beta";
import { GuideOffer } from "./GuideOffer";
import { DaySuggestions } from "../dashboard/DaySuggestions";
import { accountCopy } from "./copy";
import styles from "./Account.module.css";

export function AccountPage() {
  const { user, hasGuide } = useAuth();
  const t = useTranslations();
  const copy = accountCopy[useLocale() as Locale];
  const trial = !hasGuide && isLocationVideoPublished("WELCOME");
  const links = [
    ...(hasGuide ? [
      { href: "/my-routes", label: t("account.myRoutes"), icon: BookOpen },
      { href: "/routes/custom", label: t("account.buildRoute"), icon: Plus },
    ] : []),
    { href: "/contact", label: t("footer.contact"), icon: MessageCircle },
    { href: "/privacy/newsletter", label: copy.unsubscribe, icon: MailMinus },
    { href: "/privacy", label: t("account.privacyPolicy"), icon: ShieldCheck },
    { href: "/terms", label: t("account.termsOfUse"), icon: FileText },
  ];

  return (
    <AccountShell>
      <div className={styles.profile}>
        <div className={styles.identity}>
          <span><UserRound size={23} aria-hidden /></span>
          <div>
            <h2><bdi>{user?.name}</bdi></h2>
            <p><bdi>{user?.email}</bdi></p>
          </div>
        </div>
        {!hasGuide && <GuideOffer compact />}
        {trial ? <TrialSummary compact /> : (
          <div className={styles.access}>
            <h2><CheckCircle size={19} aria-hidden /> {betaEnabled && user?.betaAccess ? t("beta.active") : hasGuide ? t("account.packageActive") : copy.trial}</h2>
            <p>{betaEnabled && user?.betaAccess ? t("beta.terms") : hasGuide ? t("account.packageActiveDesc") : t("sample.description")}</p>
            <Link className="walk-button" href={hasGuide ? "/plan" : "/sample"}>
              {hasGuide ? copy.walk : t("guideGate.sample")} <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        )}
      </div>
      {hasGuide && <FilmLibraryLink />}
      <BetaFeedback context="account" />
      <ul className={styles.list}>
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href}>
              <Icon size={20} aria-hidden /> {label} <ChevronRight size={18} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <DaySuggestions compact />
    </AccountShell>
  );
}
