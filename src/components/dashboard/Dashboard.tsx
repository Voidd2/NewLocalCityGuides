"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight, BookOpen, ChevronRight, Heart, Landmark, Map, MapPin, Plus, Ship,
  Smile, Store, Umbrella,
} from "lucide-react";
import { MemberLink as Link } from "../guide/MemberNavigation";
import type { Locale } from "@/i18n/config";
import { useAuth } from "@/lib/auth-context";
import { resumeWalkHref, useActiveWalk, type Walk } from "../../lib/active-walk";
import {
  getSavedPosition, getSavedRoutes, getVisitedCount, resumableRoute, ROUTES_CHANGED_EVENT,
  type SavedPosition, type SavedRoute,
} from "@/lib/saved-routes";
import { RouteCards } from "@/components/routes/RouteCards";
import { useFavourites } from "@/components/ontdek/PlaceCard";
import { FilmLibraryLink } from "@/components/location/FilmLibraryLink";
import { isLocationVideoPublished } from "@/data/video-status";
import { guideCopy } from "@/components/location/guide-copy";
import { plannerCopy } from "../planner/copy";
import { GuideOffer } from "../account/GuideOffer";
import { DaySuggestions } from "./DaySuggestions";
import { AccountShell } from "../account/AccountShell";
import { AdvanceTickets } from "../activiteiten/AdvanceTickets";
import { advanceOffers } from "../../data/affiliate-offers";
import { TrialSummary } from "../account/TrialSummary";
import { BetaFeedback } from "../feedback/BetaFeedback";
import { betaEnabled } from "../../lib/beta";
import { accountCopy } from "../account/copy";
import styles from "../account/Account.module.css";

function WalkCover({ active, walk, hasGuide }: { active?: SavedRoute; walk?: Walk | null; hasGuide: boolean }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const copy = accountCopy[locale];
  const planner = plannerCopy[locale];
  const href = walk ? resumeWalkHref : active ? `/my-routes/${encodeURIComponent(active.id)}` : hasGuide ? "/plan" : "/sample";

  return (
    <section className={styles.cover}>
      <Image src="/images/leiden/koornbrug.webp" fill alt="" sizes="(min-width: 900px) 55vw, 95vw" loading="eager" />
      <div>
        <span><MapPin size={16} aria-hidden /> {walk || active ? t("dashboard.activeRoute") : "Leiden"}</span>
        <h2>{active ? <bdi>{active.name}</bdi> : hasGuide ? planner.title : copy.trial}</h2>
        {walk ? (
          <div className={styles.progress}>
            <p>{walk.step === walk.ids.length
              ? planner.returnLeg
              : `${planner.step} ${walk.step + 1} / ${walk.ids.length}`}
              {walk.family && ` · ★ ${walk.stars?.length ?? 0}`}
            </p>
            <progress aria-label={planner.step} value={walk.step + 1} max={walk.ids.length + Number(walk.loop)} />
          </div>
        ) : active ? (
          <div className={styles.progress}>
            <p>{getVisitedCount(active)} / {active.locationIds.length} {t("dashboard.stopsVisited")}</p>
            <progress aria-label={t("dashboard.stopsVisited")} value={getVisitedCount(active)} max={active.locationIds.length} />
          </div>
        ) : <p>{hasGuide ? planner.intro : t("sample.description")}</p>}
        <Link className="walk-button" href={href}>
          {walk || active ? guideCopy[locale].resume : hasGuide ? copy.walk : t("guideGate.sample")}
          <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
    </section>
  );
}

function useDashboardWalk(owner?: string) {
  const walk = useActiveWalk(owner);
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);
  const [position, setPosition] = useState<SavedPosition | null>(null);

  useEffect(() => {
    if (!owner) return;
    const refresh = () => {
      setSavedRoutes(getSavedRoutes());
      setPosition(getSavedPosition());
    };
    const frame = requestAnimationFrame(refresh);
    window.addEventListener(ROUTES_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(ROUTES_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [owner]);

  const recent = position && resumableRoute(savedRoutes, position);
  const active = recent ?? savedRoutes.find((route) => {
    const visited = getVisitedCount(route);
    return visited > 0 && visited < route.locationIds.length;
  });
  return { walk: recent ? null : walk, active, savedRoutes, priority: recent ? position?.stopId ?? undefined : undefined };
}

function MyWalk({ walk, active, savedRoutes, priority }: ReturnType<typeof useDashboardWalk>) {
  const t = useTranslations();
  const favourites = useFavourites();
  return (
    <>
      <WalkCover hasGuide active={walk ? undefined : active} walk={walk} />
      {walk ? <AdvanceTickets placement="dashboard" ids={walk.ids.slice(walk.step)} visited={walk.visited} />
        : active && <AdvanceTickets placement="dashboard" ids={active.locationIds} visited={active.arrivedLocationIds} priority={priority} />}
      <nav className={styles.shortcuts} aria-label={t("dashboard.myRoutes")}>
        <Link href="/my-routes"><BookOpen size={19} aria-hidden /> {t("dashboard.myRoutes")} ({savedRoutes.length})</Link>
        <Link href="/routes/custom"><Plus size={19} aria-hidden /> {t("account.buildRoute")}</Link>
        <Link href="/map"><Map size={19} aria-hidden /> {t("dashboard.mapOfLeiden")}</Link>
        <Link href="/ontdek?category=saved"><Heart size={19} aria-hidden /> {t("walk.saved")} ({favourites.size})</Link>
      </nav>
      <FilmLibraryLink />
    </>
  );
}

function DayTips() {
  const locale = useLocale() as Locale;
  const copy = accountCopy[locale];
  const tips = [
    { href: "/blog/leiden-with-children", label: copy.children, icon: Smile },
    { href: "/activiteiten", label: copy.tickets, icon: Ship },
    { href: "/blog/best-museums-leiden", label: copy.museums, icon: Landmark },
    { href: "/blog/leiden-market-days-schaapsvishandel", label: copy.market, icon: Store },
    { href: "/blog/leiden-rainy-day", label: copy.rain, icon: Umbrella },
  ];

  return (
    <section className={styles.tips}>
      <h2>{copy.day}</h2>
      <ul className={styles.list}>
        {tips.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href}>
              <Icon size={20} aria-hidden /> {label} <ChevronRight size={18} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Link className="walk-text-link" href="/city-guide-leiden">{{ nl: "Plan een dag in Leiden", en: "Plan a day in Leiden", de: "Einen Tag in Leiden planen" }[locale]} <ArrowRight size={17} aria-hidden /></Link>
    </section>
  );
}

type OverviewProps = { recent?: ReactNode; welcome?: ReactNode };

export function Dashboard(props: OverviewProps = {}) {
  return <AccountShell dashboard><DayOverview {...props} /></AccountShell>;
}

function DayOverview({ recent, welcome }: OverviewProps) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { user, hasGuide } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const current = useDashboardWalk(hasGuide ? user?.id : undefined);
  // Keep suggestions separate from the active itinerary and exclude its ticket
  // aliases, the Observatory's garden entry and previously visited stops.
  const covered = advanceOffers([
    ...(current.walk?.ids ?? current.active?.locationIds ?? []),
    ...current.savedRoutes.flatMap(route => route.arrivedLocationIds),
  ], locale).map(offer => offer.place);
  const extras = ["L010", "L041", "kagerplassen"].filter(id => !covered.includes(id)).slice(0, 2);

  return (
    <>
      {betaEnabled && user?.betaAccess && hasGuide && <div className="mb-5 rounded-2xl bg-[#e6eee6] px-5 py-4 text-navy-900">
        <p className="font-semibold">{t("beta.active")}</p>
        <p className="mt-1 text-sm">{t("beta.terms")}</p>
      </div>}
      {welcome && hasGuide && user?.betaAccess && !dismissed && isLocationVideoPublished("WELCOME") &&
        <section className="mx-auto mb-6 max-w-2xl">
          {welcome}
          <button type="button" className="walk-text-link min-h-11" onClick={() => setDismissed(true)}>
            {t("nav.dashboard")} <ArrowRight size={17} aria-hidden />
          </button>
        </section>}
      <div className={styles.grid}>
        <div>
          {hasGuide ? <MyWalk {...current} /> : <>
            <GuideOffer />
            {isLocationVideoPublished("WELCOME") ? <div className={styles.trialRow}><TrialSummary compact /></div> : <WalkCover hasGuide={false} />}
          </>}
        </div>
        <DayTips />
      </div>
      {recent}
      {betaEnabled && <div id="feedback" className="scroll-mt-24"><BetaFeedback context="dashboard" /></div>}
      {hasGuide && (
        <>
          <div className={styles.sectionHead}><h2>{t("dashboard.yourRoutes")}</h2></div>
          <RouteCards />
        </>
      )}
      <DaySuggestions />
      <AdvanceTickets placement="dashboard" ids={extras} suggestions />
      <Link href="/ontdek" className="walk-text-link mt-6">{t("dashboard.discoverLeiden")} <ArrowRight size={18} aria-hidden /></Link>
    </>
  );
}
