import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { formatGuidePrice } from "./product";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://citywalkstories.com"
).replace(/\/$/, "");

export const SITE_NAME = "CityWalkStories";
export const DEFAULT_IMAGE = "/opengraph-image.png";

type PageKey =
  | "home"
  | "routes"
  | "map"
  | "discover"
  | "activities"
  | "help"
  | "pricing"
  | "login"
  | "account"
  | "dashboard"
  | "myRoutes"
  | "customRoute"
  | "privacy"
  | "terms";

const pageCopy: Record<Locale, Record<PageKey, { title: string; description: string }>> = {
  nl: {
    home: { title: "Stadswandeling Leiden met je telefoon", description: "Plan zelf een dagje uit in Leiden. Wandel langs de grachten met verhalen en korte films op je telefoon. Speur met de kinderen naar details en pauzeer waar je wilt." },
    routes: { title: "Wandelroutes en fietsroutes in Leiden", description: "Vergelijk afstand en duur van routes in Leiden. Met een gratis account probeer je de stadswandeling met de introductiefilm en één halte." },
    map: { title: "Interactieve kaart van Leiden", description: "Vind historische locaties, musea, markten en lokale plekken op de interactieve kaart van Leiden." },
    discover: { title: "Musea en lokale plekken in Leiden", description: "Ontdek musea, winkels, markten, restaurants en verborgen parels in Leiden." },
    activities: { title: "Tickets in Leiden voor musea en rondvaarten", description: "Vergelijk tickets voor de Hortus, Leidse musea en rondvaarten. Bekijk prijzen voor volwassenen en kinderen en kies wat bij je dag in Leiden past." },
    help: { title: "Tickets voor musea en rondvaarten in Leiden", description: "Lees hoe je tickets ontvangt, welke leeftijdsgrenzen voor kinderen gelden en bij wie je een boeking kunt wijzigen of annuleren." },
    pricing: { title: "Wat kost de stadsgids voor Leiden?", description: `De introductieprijs is ${formatGuidePrice("nl")} per persoon. Bekijk wat er in de gids zit en probeer de welkomstfilm en één halte met een gratis account.` },
    login: { title: "Inloggen", description: "Log in op CityWalkStories om je routes en stadspakket te openen." },
    account: { title: "Mijn account", description: "Beheer je CityWalkStories-account en toegang." },
    dashboard: { title: "Dashboard", description: "Open je routes, voortgang en stadspakket." },
    myRoutes: { title: "Mijn routes", description: "Bekijk en vervolg je opgeslagen routes door Leiden." },
    customRoute: { title: "Maak je eigen route door Leiden", description: "Kies locaties en stel een persoonlijke route door Leiden samen." },
    privacy: { title: "Privacybeleid", description: "Lees hoe CityWalkStories met persoonsgegevens omgaat." },
    terms: { title: "Gebruiksvoorwaarden", description: "Lees de gebruiksvoorwaarden van CityWalkStories." },
  },
  en: {
    home: { title: "Leiden city guide on your phone", description: "Plan a day out in Leiden at your pace. Explore the historic centre with short films and stories on your phone, spot clues with the kids and take a break by the water." },
    routes: { title: "Walking and cycling routes in Leiden", description: "Compare distances and times for walking and cycling in Leiden. Try the city walk with a free account for the introduction and one stop." },
    map: { title: "Interactive map of Leiden", description: "Find historic locations, museums, markets and local places on the interactive Leiden map." },
    discover: { title: "Museums and local places in Leiden", description: "Discover museums, shops, markets, restaurants and hidden gems in Leiden." },
    activities: { title: "Leiden museum tickets and canal cruises", description: "Compare tickets for the botanical garden, museums and canal cruises in Leiden. Check adult and child prices and plan a stop along your walk." },
    help: { title: "Booking museum and cruise tickets in Leiden", description: "Find out how to receive your tickets, check age limits for children and contact the right provider to change or cancel a booking." },
    pricing: { title: "How much is the Leiden city guide?", description: `The introductory price is ${formatGuidePrice("en")} per person. See what the guide includes and try the welcome film and one stop with a free account.` },
    login: { title: "Log in", description: "Log in to CityWalkStories to access your routes and city package." },
    account: { title: "My account", description: "Manage your CityWalkStories account and access." },
    dashboard: { title: "Dashboard", description: "Open your routes, progress and city package." },
    myRoutes: { title: "My routes", description: "View and continue your saved routes through Leiden." },
    customRoute: { title: "Build your own Leiden route", description: "Choose locations and create a personal route through Leiden." },
    privacy: { title: "Privacy policy", description: "Learn how CityWalkStories handles personal data." },
    terms: { title: "Terms of use", description: "Read the CityWalkStories terms of use." },
  },
  de: {
    home: { title: "Stadtrundgang durch Leiden auf eigene Faust", description: "Plane deinen Ausflug nach Leiden. Entdecke mit kurzen Filmen und Geschichten auf dem Handy die Altstadt, löse mit den Kindern Rätsel und mach Pause, wann du willst." },
    routes: { title: "Spaziergänge und Fahrradrouten in Leiden", description: "Vergleiche Länge und Dauer der Routen in Leiden. Mit einem kostenlosen Konto kannst du den Einführungsfilm und eine Station des Rundgangs ausprobieren." },
    map: { title: "Interaktive Karte von Leiden", description: "Finde historische Orte, Museen, Märkte und lokale Plätze auf der interaktiven Leiden-Karte." },
    discover: { title: "Museen und lokale Orte in Leiden", description: "Entdecke Museen, Geschäfte, Märkte, Restaurants und versteckte Schätze in Leiden." },
    activities: { title: "Leiden-Tickets für Museen und Grachtenfahrten", description: "Vergleiche Tickets für den Hortus, Museen und Grachtenfahrten in Leiden. Finde Preise für Erwachsene und Kinder und plane deinen Besuch." },
    help: { title: "Hilfe zur Ticketbuchung in Leiden", description: "Erfahre, wie du deine Tickets erhältst, worauf es bei Kinderpreisen ankommt und wer dir bei Änderungen oder Stornierungen hilft." },
    pricing: { title: "Was kostet der Stadtführer für Leiden?", description: `Der Einführungspreis beträgt ${formatGuidePrice("de")} pro Person. Entdecke die Inhalte und teste mit einem kostenlosen Konto den Begrüßungsfilm und eine Station.` },
    login: { title: "Anmelden", description: "Melde dich an, um deine Routen und dein Stadtpaket zu öffnen." },
    account: { title: "Mein Konto", description: "Verwalte dein CityWalkStories-Konto und deinen Zugang." },
    dashboard: { title: "Übersicht", description: "Öffne deine Routen, deinen Fortschritt und dein Stadtpaket." },
    myRoutes: { title: "Meine Routen", description: "Sieh dir deine gespeicherten Routen durch Leiden an." },
    customRoute: { title: "Eigene Leiden-Route erstellen", description: "Wähle Orte und erstelle eine persönliche Route durch Leiden." },
    privacy: { title: "Datenschutzerklärung", description: "Erfahre, wie CityWalkStories personenbezogene Daten verarbeitet." },
    terms: { title: "Nutzungsbedingungen", description: "Lies die Nutzungsbedingungen von CityWalkStories." },
  },
};

export function asLocale(locale: string): Locale {
  return locale === "en" || locale === "de" ? locale : "nl";
}

export function localizedUrl(locale: Locale, path = ""): string {
  return `${SITE_URL}/${locale}${path === "/" ? "" : path}`;
}

export function languageAlternates(path = "") {
  return {
    nl: localizedUrl("nl", path),
    en: localizedUrl("en", path),
    de: localizedUrl("de", path),
    "x-default": localizedUrl("nl", path),
  };
}

export function blogFeedPath(locale: string) {
  return locale === "en" || locale === "de" ? `/feed.xml?lang=${locale}` : "/feed.xml";
}

export function createPageMetadata(
  localeValue: string,
  key: PageKey,
  path = "",
  options: { index?: boolean; image?: string } = {},
): Metadata {
  const locale = asLocale(localeValue);
  return createDynamicMetadata({ locale, ...pageCopy[locale][key], path, image: options.image, index: options.index !== false });
}

export function createDynamicMetadata({
  locale: localeValue,
  title,
  description,
  path,
  image,
  article,
  index = false,
}: {
  locale: string;
  title: string;
  description: string;
  path: string;
  image?: string | null;
  article?: { publishedAt: string; updatedAt: string; section: string };
  index?: boolean;
}): Metadata {
  const locale = asLocale(localeValue);
  const canonical = localizedUrl(locale, path);
  return {
    title,
    description,
    alternates: { canonical, languages: languageAlternates(path) },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: locale === "nl" ? "nl_NL" : locale === "en" ? "en_GB" : "de_DE",
      ...(article ? {
        type: "article" as const,
        publishedTime: article.publishedAt,
        modifiedTime: article.updatedAt,
        section: article.section,
      } : { type: "website" as const }),
      images: [{ url: `${SITE_URL}${image ?? DEFAULT_IMAGE}`, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}${image ?? DEFAULT_IMAGE}`],
    },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
  };
}
