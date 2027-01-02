"use client";

import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { useNavigationCopy } from "./use-navigation-copy";
import { ChevronDown, Globe2, LockKeyhole, Menu, UserRound, X } from "lucide-react";
import { MemberLink } from "../guide/MemberNavigation";
import { Link, usePathname } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";
import { Wordmark } from "@/components/brand/Wordmark";
import { isLocationVideoPublished } from "@/data/video-status";
import { locales } from "../../i18n/config";

const languageError = {
  nl: "Je taalkeuze kon niet worden opgeslagen. Probeer het opnieuw.",
  en: "We couldn’t save your language. Try again.",
  de: "Deine Sprache konnte nicht gespeichert werden. Versuche es erneut.",
};

export function Header() {
  const { t, locale } = useNavigationCopy();
  const pathname = usePathname();
  const { isLoggedIn, hasGuide, sessionError, saveLanguage, savedLanguage, isLoading } = useAuth();
  const [languageState, setLanguageState] = useState<"idle" | "saving" | "error">("idle");
  const [open, setOpen] = useState<"lang" | "menu" | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const root = useRef<HTMLElement>(null);
  const close = () => setOpen(null);

  // The shared layout can remain visible during navigation from a scrolled map.
  // Start newly opened pages at the top, retaining browser back and hash behaviour.
  const linkTarget = useRef<string | null>(null);
  useEffect(() => {
    function track(event: MouseEvent) {
      if (event.metaKey || event.ctrlKey || event.button !== 0) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      linkTarget.current =
        link &&
        !link.hash &&
        !link.target &&
        link.origin === location.origin &&
        link.pathname !== location.pathname
          ? link.pathname
          : null;
    }
    function reset() {
      linkTarget.current = null;
    }
    document.addEventListener("click", track, true);
    window.addEventListener("popstate", reset);
    return () => {
      document.removeEventListener("click", track, true);
      window.removeEventListener("popstate", reset);
    };
  }, []);
  useLayoutEffect(() => {
    if (linkTarget.current === location.pathname && !location.hash) window.scrollTo(0, 0);
    linkTarget.current = null;
  }, [pathname]);

  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 24);
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  const overPhoto = pathname === "/" && !scrolled && !open;
  const links = [
    [isLoggedIn ? "/dashboard" : "/", t(isLoggedIn ? "nav.dashboard" : "nav.home")],
    ["/ontdek", t(isLoggedIn ? "nav.ontdek" : "walk.places")],
    ["/routes", t("nav.routes")],
    ["/map", t("nav.map")],
    ["/activiteiten", t("tickets.nav")],
  ];
  const menuLinks = [
    ...links,
    ...(hasGuide && isLoggedIn && !sessionError && isLocationVideoPublished("WELCOME") ? [["/films", locale === "de" ? "Filme" : "Films"]] : []),
    ...(!isLoggedIn ? [["/#how", t("home.howItWorks")]] : []),
    ...(hasGuide ? [["/ontdek?category=saved", t("walk.saved")]] : []),
    ...(!hasGuide ? [["/trial", t("guideGate.trial")]] : []),
    ["/blog", t("nav.blog")],
    ...(!hasGuide ? [["/pricing", t(isLoggedIn ? "dashboard.viewPackage" : "nav.pricing")]] : []),
  ];
  if (hasGuide) menuLinks.push(["/my-routes", t("nav.myRoutes")], ["/routes/custom", t("nav.buildRoute")]);
  const account = isLoggedIn ? "/account" : "/login";
  const nav = ([href, label]: string[]) => (
    <MemberLink key={href} href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}>
      {(href === "/map" || (href === "/routes" && isLoggedIn)) && !hasGuide && <LockKeyhole className="mr-1 inline-block align-text-bottom" size={14} />}{label}
    </MemberLink>
  );

  return (
    <header ref={root} lang={locale} className={`site-top ${overPhoto ? "site-top-hero" : ""}`}>
      <a className="skip-guide" href="#main">
        {t("walk.skip")}
      </a>
      <div className="walk-wrap top-row">
        <Link href={isLoggedIn ? "/dashboard" : "/"} locale={savedLanguage ?? undefined} onClick={close}>
          <Wordmark />
        </Link>
        <nav className="main-links" aria-label={t("walk.navigation")}>
          {links.map(nav)}
        </nav>
        <div className="top-actions">
          <div className="relative">
            <button
              type="button"
              className="lang-toggle"
              disabled={isLoading}
              onClick={() => { setOpen(open === "lang" ? null : "lang"); if (languageState === "error") setLanguageState("idle"); }}
              aria-label={t("header.changeLanguage")}
              aria-expanded={open === "lang"}
            >
              <Globe2 size={18} />
              {locale.toUpperCase()}
              <ChevronDown size={14} />
            </button>
            {open === "lang" && (
              <div className="header-dropdown" aria-busy={languageState === "saving"}>
                {locales.map((lang) => (
                  <Link
                    key={lang}
                    lang={lang}
                    href={
                      pathname +
                      (typeof window !== "undefined" ? window.location.search + window.location.hash : "")
                    }
                    locale={lang}
                    onClick={async event => {
                      if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
                      if (!isLoggedIn) { close(); return; }
                      event.preventDefault();
                      if (languageState === "saving") return;
                      const href = event.currentTarget.href;
                      const source = window.location.href;
                      setLanguageState("saving");
                      if (!await saveLanguage(lang)) {
                        setLanguageState("error");
                        return;
                      }
                      setLanguageState("idle");
                      close();
                      // A slow save must not take someone back to a page they already left.
                      if (lang !== locale && window.location.href === source) window.location.replace(href);
                    }}
                    aria-current={locale === lang ? "true" : undefined}
                  >
                    {{ nl: "Nederlands", en: "English", de: "Deutsch" }[lang]}
                  </Link>
                ))}
                {languageState === "error" && <p role="alert" className="p-3 text-sm text-red-800">{languageError[locale]}</p>}
              </div>
            )}
          </div>
          <Link className="account-link" href={account} locale={savedLanguage ?? undefined} onClick={close}>
            <UserRound size={17} />
            {isLoggedIn ? t("nav.account") : t("nav.login")}
          </Link>
          <button
            type="button"
            className="open-nav"
            onClick={() => setOpen(open === "menu" ? null : "menu")}
            aria-expanded={open === "menu"}
            aria-label="Menu"
          >
            {open === "menu" ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open === "menu" && (
        <nav className="mobile-links" aria-label={t("walk.navigation")}>
          {menuLinks.map(nav)}
          <Link href={account} locale={savedLanguage ?? undefined} onClick={close}>
            {isLoggedIn ? t("nav.account") : t("nav.login")}
          </Link>
        </nav>
      )}
    </header>
  );
}
