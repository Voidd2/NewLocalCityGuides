"use client";

import { createContext, useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, BusFront, Clapperboard, LockKeyhole, Map, Route, Ticket, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import { SessionNotice, useAuth } from "@/lib/auth-context";
import { memberDestination, memberLanguageRedirect, memberVisit, type GuideFeature } from "../../lib/member-navigation";
import { GuideInterest } from "./GuideInterest";
import { trialEntry } from "./trial-entry";
import styles from "./MemberNavigation.module.css";

const copy = {
  nl: {
    title: { map: "De interactieve kaart", plan: "Plan je eigen dag", routes: "Je wandelroute door Leiden", guide: "De volledige stadsgids" },
    access: "Voor deze functie heb je de volledige gids nodig. Je proefwandeling blijft beschikbaar.",
    walk: "Start bij een van de 13 haltes en ontdek verhalen op 44 plekken in Leiden. Pauzeer wanneer je wilt.",
    films: "Bekijk alle 20 films en luister naar de verhalen bij de haltes.",
    map: "Volg de route op de kaart en vind onderweg speurvragen voor kinderen.",
    travel: "Al in je proefwandeling",
    transit: "Vergelijk lopen en de bus naar je museum. Bekijk actuele vertrektijden waar beschikbaar.",
    close: "Sluiten", trial: "Mijn proefwandeling", full: "Mijn films", back: "Terug naar dashboard",
  },
  en: {
    title: { map: "The interactive map", plan: "Plan your own day", routes: "Your walk through Leiden", guide: "The full city guide" },
    access: "This feature requires the full guide. You can keep using your trial walk.",
    walk: "Start at any of the 13 stops and discover stories at 44 places in Leiden. Pause whenever you like.",
    films: "Watch all 20 films and listen to the stories at each stop.",
    map: "Follow your route on the map and try the children’s challenges along the way.",
    travel: "Already in your trial",
    transit: "Compare walking and bus routes to your museum, with live departure times where available.",
    close: "Close", trial: "My trial walk", full: "My films", back: "Back to dashboard",
  },
  de: {
    title: { map: "Die interaktive Karte", plan: "Plane deinen Tag", routes: "Dein Rundgang durch Leiden", guide: "Der komplette Stadtführer" },
    access: "Für diese Funktion brauchst du den Stadtführer. Dein Probespaziergang bleibt verfügbar.",
    walk: "Starte an einer der 13 Stationen und entdecke Geschichten an 44 Orten in Leiden. Mach jederzeit eine Pause.",
    films: "Sieh dir alle 20 Filme an und höre die Geschichten an den Stationen.",
    map: "Folge der Route auf der Karte und löse unterwegs Rätsel mit den Kindern.",
    travel: "Schon im Probespaziergang",
    transit: "Vergleiche Fußweg und Bus zum Museum. Wenn verfügbar, siehst du die aktuellen Abfahrtszeiten.",
    close: "Schließen", trial: "Mein Probespaziergang", full: "Meine Filme", back: "Zum Dashboard",
  },
};

const GuideDialog = createContext<((feature: GuideFeature) => void) | null>(null);

export function MemberLink({ href, children, onClick, ...rest }: ComponentProps<typeof Link>) {
  const { isLoggedIn, hasGuide, sessionError, savedLanguage } = useAuth();
  const labels = copy[useLocale() as Locale];
  const open = useContext(GuideDialog);
  if (!isLoggedIn || typeof href !== "string") return <Link {...rest} href={href} onClick={onClick}>{children}</Link>;
  // A failed status check is not a downgrade to a trial account.
  const target = sessionError ? { href } : memberDestination(href, hasGuide);
  return (
    <Link {...rest} locale={rest.locale ?? savedLanguage ?? undefined} href={target.href} aria-haspopup={target.feature && open ? "dialog" : rest["aria-haspopup"]}
      onClick={event => {
        onClick?.(event);
        if (!open || !target.feature || event.defaultPrevented || event.button !== 0 ||
            event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(target.feature);
      }}>
      {href === "/trial" ? (hasGuide ? labels.full : labels.trial) : children}
    </Link>
  );
}

export function MemberTrail({ children, route = false }: { children: ReactNode; route?: boolean }) {
  const { isLoggedIn, hasGuide } = useAuth();
  const t = useTranslations("nav");
  if (!isLoggedIn) return children;
  return <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
    <DashboardBack />
    {route && hasGuide ? children : <Link href="/ontdek" className="walk-text-link"><ArrowLeft size={16} aria-hidden />{t("ontdek")}</Link>}
  </div>;
}

export function DashboardBack({ className = "" }: { className?: string }) {
  const { savedLanguage } = useAuth();
  const locale = useLocale() as Locale;
  const labels = copy[savedLanguage ?? locale];
  return <Link className={styles.back + " " + className} href="/dashboard" locale={savedLanguage ?? undefined}>
    <ArrowLeft size={17} aria-hidden /> {labels.back}
  </Link>;
}

function Benefits({ feature, close }: { feature: GuideFeature; close?: () => void }) {
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const trial = trialEntry(true);
  const text = copy[locale];
  const Heading = close ? "h2" : "h1";
  return (
    <div className={styles.info}>
      <div className={styles.label}><LockKeyhole size={15} aria-hidden /> CityWalkStories · Leiden</div>
      <Heading id={close ? "guide-title" : undefined}>{text.title[feature]}</Heading>
      {feature !== "guide" && <p>{trial.films ? text.access : t("guideGate.title")}</p>}
      <GuideInterest locale={locale} />
      <ul>
        <li><Route aria-hidden />{text.walk}</li>
        {trial.films && <li><Clapperboard aria-hidden />{text.films}</li>}
        <li><Map aria-hidden />{text.map}</li>
        <li><Ticket aria-hidden />{t("pricing.extras")}</li>
      </ul>
      {trial.films && <div className={styles.travel}>
        <BusFront aria-hidden /><div><strong>{text.travel}</strong><p>{text.transit}</p></div>
      </div>}
      <Link href={trial.href} onClick={close} className="walk-text-link w-full">
        {trial.films ? text.trial : t("pricing.readSample")} <ArrowRight size={17} aria-hidden />
      </Link>
      <Link href="/dashboard" onClick={close} className="walk-text-link w-full justify-center">{text.back}</Link>
    </div>
  );
}

export function MemberNavigation({ children }: { children: ReactNode }) {
  const { user, hasGuide, sessionError } = useAuth();
  const dialog = useRef<HTMLDialogElement>(null);
  const [feature, setFeature] = useState<GuideFeature | null>(null);
  const path = usePathname();
  const text = copy[useLocale() as Locale];
  function close() { dialog.current?.close(); }
  // Keep the dialog mounted until its close event clears the selected feature.
  // Otherwise the same button can stop responding after a session change.
  useEffect(() => { close(); }, [path, user?.id, hasGuide, sessionError]);
  useEffect(() => {
    if (!feature) return;
    // The modal hides the controls. Keep the current position for an explicit resume.
    document.querySelectorAll<HTMLMediaElement>("main [data-guide-playback]").forEach(media => media.pause());
    dialog.current?.showModal();
  }, [feature]);
  return <GuideDialog.Provider value={setFeature}>
    {children}
    {feature && <dialog ref={dialog} aria-labelledby="guide-title" className={styles.dialog}
        onClose={() => setFeature(null)}
        onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <button type="button" className={styles.close} aria-label={text.close} onClick={close}><X size={21} /></button>
      <Benefits feature={feature} close={close} />
    </dialog>}
  </GuideDialog.Provider>;
}

// These public pages double as member destinations. Their visitor content
// must remain readable even when the session endpoint is unreachable.
const publicMemberPages = new Set(["/leiden-tours", "/city-guide-leiden", "/pricing", "/routes", "/ontdek"]);

// Direct visits, saved links and browser history must match the in-app links.
// This is presentation only. The server still checks every protected resource.
export function MemberPage({ children }: { children: ReactNode }) {
  const { isLoggedIn, hasGuide, sessionError, user, savedLanguage } = useAuth();
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const path = usePathname();
  const router = useRouter();
  const target = isLoggedIn && !sessionError ? memberDestination(path, hasGuide) : { href: path };
  const redirect = !target.feature && target.href !== path ? target.href : null;
  const [previous, setPrevious] = useState<ReturnType<typeof memberVisit>>(null);
  const visit = memberVisit(previous, user?.id, path, locale, savedLanguage);
  if (visit !== previous) setPrevious(visit);
  const changeLanguage = !sessionError && !!visit?.language && visit.language !== locale;
  useEffect(() => {
    if (changeLanguage) {
      const url = memberLanguageRedirect(visit, redirect, window.location.search, window.location.hash);
      if (url) window.location.replace(url);
    } else if (redirect) router.replace(redirect);
  }, [changeLanguage, visit, redirect, router]);
  const needsSession = publicMemberPages.has(path)
    ? isLoggedIn
    : !!memberDestination(path, false).feature || path === "/films";
  if (sessionError && needsSession) {
    return <div className="walk-wrap py-6">{isLoggedIn && <DashboardBack />}<SessionNotice locale={locale} /></div>;
  }
  if (redirect || changeLanguage) return <p role="status" className="p-12 text-center">{t("common.loading")}</p>;
  if (target.feature) return <div className={styles.standalone}><Benefits feature={target.feature} /></div>;
  return <>{children}</>;
}
