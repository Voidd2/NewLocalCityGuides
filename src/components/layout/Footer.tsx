"use client";

import { useAuth } from "@/lib/auth-context";
import { useNavigationCopy } from "./use-navigation-copy";
import { Link } from "@/i18n/navigation";
import { Wordmark } from "@/components/brand/Wordmark";

export function Footer() {
  const { t, locale } = useNavigationCopy();
  const { isLoggedIn } = useAuth();
  if (isLoggedIn) return (
    <footer className="walk-footer" lang={locale}>
      <div className="walk-wrap">
        <nav className="footer-meta" aria-label={t("footer.navigation")}>
          <Link locale={locale} href="/dashboard">{t("nav.dashboard")}</Link>
          <Link locale={locale} href="/photos">{t("walk.photos")}</Link>
          <Link locale={locale} href="/contact">{t("footer.contact")}</Link>
          <Link locale={locale} href="/privacy">{t("footer.privacy")}</Link>
          <Link locale={locale} href="/terms">{t("footer.terms")}</Link>
        </nav>
      </div>
    </footer>
  );
  return (
    <footer className="walk-footer">
      <div className="walk-wrap">
        <div className="footer-main">
          <div>
            <Link href="/">
              <Wordmark />
            </Link>
            <p>{t("walk.subtitle")}</p>
          </div>
          <nav aria-label={t("footer.discover")}>
            <Link href="/routes">{t("nav.routes")}</Link>
            <Link href="/ontdek">{t("nav.ontdek")}</Link>
            <Link href="/activiteiten">{t("tickets.nav")}</Link>
            <Link href="/#how">{t("home.howItWorks")}</Link>
            <Link href="/map">{t("nav.map")}</Link>
            <Link href="/leiden/places">{t("entityPage.allPlaces")}</Link>
          </nav>
          <nav aria-label={t("footer.cityGuide")}>
            <Link href="/leiden">
              {locale === "nl" ? "Stadswandeling Leiden" : locale === "de" ? "Rundgang durch Leiden" : "Leiden walking tour"}
            </Link>
            <Link href="/leiden/things-to-do">
              {locale === "nl" ? "Wat te doen in Leiden" : locale === "de" ? "Tipps für Leiden" : "Things to do in Leiden"}
            </Link>
            <Link href="/city-guide-leiden">{t("nav.cityGuide")}</Link>
            <Link href="/pricing">{t("nav.pricing")}</Link>
            <Link href="/blog">{t("nav.blog")}</Link>
            <Link href="/contact">{t("footer.contact")}</Link>
          </nav>
        </div>
        <div className="footer-meta">
          <span>© {new Date().getFullYear()} CityWalkStories</span>
          <Link href="/photos">{t("walk.photos")}</Link>
          <Link href="/privacy">{t("footer.privacy")}</Link>
          <Link href="/terms">{t("footer.terms")}</Link>
        </div>
      </div>
    </footer>
  );
}
