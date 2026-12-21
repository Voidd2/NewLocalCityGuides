"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, BookOpen, Heart, LogOut, Map, Plus, UserRound } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { authFeedback, SessionNotice, useAuth } from "@/lib/auth-context";
import { getSavedRoutes, getVisitedCount, ROUTES_CHANGED_EVENT, type SavedRoute } from "@/lib/saved-routes";
import { RouteCards } from "@/components/routes/RouteCards";
import { useFavourites } from "@/components/ontdek/PlaceCard";
import { FilmLibraryLink } from "@/components/location/FilmLibraryLink";
import { guideCopy } from "@/components/location/guide-copy";

export function Dashboard() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const copy = guideCopy[locale];
  const router = useRouter();
  const { user, isLoading, hasPaid, logout, sessionError, isLoggingOut } = useAuth();
  const leaving = useRef(false);
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);
  const favourites = useFavourites();

  useEffect(() => {
    if (!isLoading && !user && !sessionError) router.replace(leaving.current ? "/" : "/login");
  }, [isLoading, user, sessionError, router]);

  async function handleLogout() {
    if (leaving.current) return;
    leaving.current = true;
    if ((await logout()).error) leaving.current = false;
  }

  useEffect(() => {
    const refresh = () => setSavedRoutes(getSavedRoutes());
    const frame = requestAnimationFrame(refresh);
    window.addEventListener(ROUTES_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(ROUTES_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  if (sessionError && !user) return <SessionNotice locale={locale} />;
  if (isLoading || !user) return <p className="p-12 text-center">{t("common.loading")}</p>;
  const active = hasPaid && savedRoutes.find((route) => getVisitedCount(route) > 0 && getVisitedCount(route) < route.locationIds.length);

  return <section className="walk-wrap guide-page text-navy-900">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link href="/account" className="walk-text-link min-h-11"><UserRound size={17} /> {t("nav.account")}</Link>
      <button type="button" className="walk-text-link min-h-11 disabled:opacity-60" disabled={isLoggingOut} onClick={handleLogout}>
        {isLoggingOut ? authFeedback[locale].signingOut : t("common.logout")} <LogOut size={17} />
      </button>
    </div>
    <SessionNotice locale={locale} />
    <h1 className="break-words">{t("dashboard.welcome", { name: user.name })}</h1>
    <div className="flex flex-wrap gap-3">
      {hasPaid && <Link href="/my-routes" className="walk-button">
        <BookOpen size={18} /> {t("dashboard.myRoutes")} ({savedRoutes.length})
      </Link>}
      {hasPaid && <Link className="walk-text-link min-h-11 px-2" href="/routes/custom"><Plus size={18} /> {t("dashboard.createOwnRoute")}</Link>}
      {hasPaid && <Link className="walk-text-link min-h-11 px-2" href="/map"><Map size={18} /> {t("dashboard.mapOfLeiden")}</Link>}
      {hasPaid ? <Link className="walk-text-link min-h-11 px-2" href="/ontdek?category=saved">
        <Heart size={18} /> {t("walk.saved")} ({favourites.size})
      </Link> : <Link className="walk-button" href="/sample">{t("guideGate.sample")} <ArrowRight size={17} /></Link>}
    </div>
    {active && <div className="guide-band">
      <div>
        <span className="walk-label">{t("dashboard.activeRoute")}</span>
        <h2 className="mt-3 break-words">{active.name}</h2>
        <p>{getVisitedCount(active)}/{active.locationIds.length} {t("dashboard.stopsVisited")}</p>
      </div>
      <Link className="walk-button" href={`/my-routes/${active.id}`}>{copy.resume} <ArrowRight size={17} /></Link>
    </div>}
    <FilmLibraryLink />
    {!hasPaid && <div className="guide-band">
      <div><h2>{t("dashboard.noPackage")}</h2><p>{t("walk.priceNote")}</p></div>
      <Link className="walk-button" href="/pricing">{t("dashboard.viewPackage")} <ArrowRight size={17} /></Link>
    </div>}
    <h2 className="mb-6 mt-12">{t(hasPaid ? "dashboard.yourRoutes" : "dashboard.routesPreview")}</h2>
    <RouteCards />
    <div className="mt-8 flex flex-wrap gap-6">
      <Link href="/ontdek" className="walk-text-link">{t("dashboard.discoverLeiden")} <ArrowRight size={18} /></Link>
      <Link href="/activiteiten" className="walk-text-link">{t("dashboard.bookActivities")} <ArrowRight size={18} /></Link>
    </div>
  </section>;
}
