import type { Locale } from "../i18n/config";
import { getSchaapsvishandelUrl } from "./external-sites";
import { tastingSpots } from "./tasting-spots";

export type TastingKind = "fish" | "cheese";
export type TastingId = "S030" | "S031" | "S032" | "S051";

function stop(id: TastingId, kind: TastingKind) {
  const spot = tastingSpots.find((item) => item.id === id);
  if (!spot?.coords || !spot.phone || !spot.website || spot.hours?.length !== 7) {
    throw new Error(`Incomplete tasting stop ${id}`);
  }
  const { name, coords, address, phone, website, hours } = spot;
  return { id, kind, name, coords, address, phone, website, hours, minutes: 10 };
}

// Prefer the city-centre stalls to the fish shop when both are open.
export const tastingStops = [
  stop("S031", "fish"),
  stop("S032", "fish"),
  stop("S030", "fish"),
  stop("S051", "cheese"),
];
export type TastingStop = (typeof tastingStops)[number];

const timeZone = "Europe/Amsterdam";
const minute = 60_000;
const day = 1_440 * minute;
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

// Use UTC dates as local calendar keys, so a 23- or 25-hour Sunday is still one calendar day.
function leidenTime(time: Date) {
  const parts = Object.fromEntries(clock.formatToParts(time).map(({ type, value }) => [type, Number(value)]));
  const date = Date.UTC(parts.year, parts.month - 1, parts.day);
  return { date, minutes: parts.hour * 60 + parts.minute };
}

function weekday(date: number) {
  return (new Date(date).getUTCDay() + 6) % 7;
}

function parseRange(value: string) {
  if (value === "Gesloten") return null;
  const match = /^(\d\d):(\d\d)-(\d\d):(\d\d)$/.exec(value);
  if (!match) throw new Error(`Invalid shop hours: ${value}`);
  const [, h1, m1, h2, m2] = match.map(Number);
  const from = h1 * 60 + m1;
  const until = h2 * 60 + m2;
  if (h1 < 4 || h2 > 23 || m1 > 59 || m2 > 59 || from >= until) {
    throw new Error(`Expected daytime hours: ${value}`);
  }
  return { from, until };
}

const schedules = new Map<string, ReturnType<typeof parseRange>[]>(
  tastingStops.map((place) => [place.id, place.hours.map(parseRange)]),
);

// Article 2.1.2.5, Leiden. Only these exceptions can fall on a Wednesday or Saturday.
export function regularMarketCancelled(month: number, day: number) {
  return (month === 1 && day === 1) || (month === 10 && day === 3) ||
    (month === 12 && (day === 25 || day === 26));
}

// Date-specific exceptions from the operator. Sources and maintenance notes in docs/PROEVEN.md.
function confirmedClosure(id: string, date: number) {
  if ((id === "S030" || id === "S031" || id === "S032") &&
    (date === Date.UTC(2026, 11, 25) || date === Date.UTC(2026, 11, 26))) return "christmas";
  if (id === "S031" || id === "S032") {
    const localDate = new Date(date);
    if (regularMarketCancelled(localDate.getUTCMonth() + 1, localDate.getUTCDate())) return "noMarket";
  }
  return null;
}

// Extra caution on Dutch holidays and Leidens Ontzet. A holiday alone cannot prove a closure.
const movableHolidays = new Set([
  "2026-04-03", "2026-04-05", "2026-04-06", "2026-05-14", "2026-05-24", "2026-05-25",
  "2027-03-26", "2027-03-28", "2027-03-29", "2027-05-06", "2027-05-16", "2027-05-17",
]);
function specialDay(date: number) {
  const iso = new Date(date).toISOString().slice(0, 10);
  return movableHolidays.has(iso) || ["01-01", "04-27", "05-05", "10-03", "12-25", "12-26"].includes(iso.slice(5));
}

function slot(id: string, date: number) {
  return confirmedClosure(id, date) ? null : schedules.get(id)?.[weekday(date)];
}

export function tastingOpen(id: string, at: Date, stayMinutes = 0): boolean {
  if (!Number.isFinite(at.getTime()) || !Number.isFinite(stayMinutes) || stayMinutes < 0) return false;
  const { date, minutes } = leidenTime(at);
  const range = slot(id, date);
  // Leave before closing, as in the original route planner.
  const end = minutes + (at.getTime() % minute) / minute + stayMinutes;
  return !!range && minutes >= range.from && end < range.until;
}

// Return the next start of business strictly after 'at', even during an open period.
export function nextTastingOpening(id: string, at: Date): Date | null {
  if (!schedules.has(id) || !Number.isFinite(at.getTime())) return null;
  const { date, minutes } = leidenTime(at);
  // Christmas Day and New Year's Day can cancel two consecutive weekly markets.
  for (let offset = 0; offset <= 21; offset++) {
    const next = date + offset * day;
    const range = slot(id, next);
    if (!range || (offset === 0 && minutes >= range.from)) continue;
    // At local noon the UTC offset already matches all our daytime opening times.
    const noon = leidenTime(new Date(next + 720 * minute));
    return new Date(next + (range.from - (noon.minutes - 720)) * minute);
  }
  return null;
}

const copy = {
  nl: {
    closed: "Gesloten",
    warning: "Op feestdagen en rond 3 oktober kunnen de tijden afwijken. Controleer de website voor je vertrekt.",
    special: "De tijden voor deze feestdag zijn niet bevestigd. Bel even voor je een omweg maakt.",
    christmas: "Schaap’s Vishandel is op 25 en 26 december 2026 op alle locaties gesloten.",
    noMarket: "Vandaag is er geen gewone weekmarkt in de binnenstad. Kijk bij de winkel voor eventuele wijzigingen.",
    fish: {
      title: "Haring of kibbeling",
      description: "Bestel bij Schaap’s Vishandel een haring of een portie warme kibbeling.",
      family: "Zien de kinderen welke vis een krokant jasje heeft?",
      disclosure: "Ons familiebedrijf · je betaalt je bestelling apart.",
    },
    cheese: {
      title: "Leidse kaas met komijn",
      description: "Vraag bij Fromagerie Bon naar Boeren Leidsche kaas. Voor een aparte proeverij vanaf twee personen raadt de winkel aan te reserveren.",
      family: "Kunnen de kinderen de komijnzaadjes in de kaas ontdekken?",
      disclosure: "Winkelbezoek · kaas en een eventuele proeverij betaal je apart.",
    },
  },
  en: {
    closed: "Closed",
    warning: "Hours may vary on public holidays and around 3 October. Check the website before you go.",
    special: "Holiday hours are unconfirmed for this date. Call before making a detour.",
    christmas: "All Schaap’s Vishandel locations are closed on 25 and 26 December 2026.",
    noMarket: "The regular city centre market is not running today. Check with the shop for any changes.",
    fish: {
      title: "Herring or kibbeling",
      description: "At Schaap’s Vishandel, order a herring or try kibbeling, bite-sized pieces of freshly fried fish.",
      family: "Can the children spot which fish has a crispy coating?",
      disclosure: "Our family business · pay separately for your order.",
    },
    cheese: {
      title: "Leiden cheese with cumin",
      description: "Ask Fromagerie Bon for Boeren Leidsche, a local farmhouse cheese. For a separate tasting for two or more people, the shop recommends booking ahead.",
      family: "Can the children find the cumin seeds in the cheese?",
      disclosure: "Shop visit · cheese and tastings cost extra.",
    },
  },
  de: {
    closed: "Geschlossen",
    warning: "An Feiertagen und um den 3. Oktober können die Zeiten abweichen. Prüfe vorab die Website.",
    special: "Die Öffnungszeiten für diesen Feiertag sind nicht bestätigt. Ruf vor einem Umweg kurz an.",
    christmas: "Am 25. und 26. Dezember 2026 bleiben alle Verkaufsstellen von Schaap’s Vishandel geschlossen.",
    noMarket: "Heute findet kein regulärer Wochenmarkt in der Innenstadt statt. Frag im Geschäft nach möglichen Änderungen.",
    fish: {
      title: "Hering oder Kibbeling",
      description: "Bestelle bei Schaap’s Vishandel einen Hering oder eine Portion Kibbeling, kleine frittierte Fischstücke.",
      family: "Erkennen die Kinder, welcher Fisch eine knusprige Hülle hat?",
      disclosure: "Unser Familienbetrieb · du bezahlst deine Bestellung separat.",
    },
    cheese: {
      title: "Leidener Käse mit Kreuzkümmel",
      description: "Frag bei Fromagerie Bon nach Boeren Leidsche, einem regionalen Bauernkäse. Für eine separate Verkostung ab zwei Personen empfiehlt das Geschäft eine Reservierung.",
      family: "Entdecken die Kinder die Kreuzkümmelsamen im Käse?",
      disclosure: "Ladenbesuch · Käse und Verkostungen kosten extra.",
    },
  },
};

export function isTastingStop(id: string): id is TastingId {
  return schedules.has(id);
}

// The weekly schedule can also render on a cached page before the visitor's clock is available.
export function tastingSchedule(id: string, locale: Locale) {
  const place = tastingStops.find((item) => item.id === id);
  if (!place) return undefined;
  const t = copy[locale];
  const days = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone });
  const week = place.hours.map((value, i) => ({
    day: days.format(Date.UTC(2024, 0, 1 + i, 12)),
    hours: value === "Gesloten" ? t.closed : value.replace("-", "–"),
  }));
  return {
    ...place,
    ...t[place.kind],
    website: place.kind === "cheese"
      ? "https://www.fromageriebon.nl/proeverijen/"
      : getSchaapsvishandelUrl(locale) + (id === "S030" ? "/bezoek-ons" : "/marktkraam-leiden"),
    week,
    warning: t.warning,
  };
}

export function tastingInfo(id: string, locale: Locale, at: Date) {
  const schedule = tastingSchedule(id, locale);
  if (!schedule || !Number.isFinite(at.getTime())) return undefined;
  const t = copy[locale];
  const { date } = leidenTime(at);
  const nextOpening = nextTastingOpening(id, at);
  const closed = confirmedClosure(id, date);
  const uncertain = !closed && specialDay(date);
  return {
    ...schedule,
    open: tastingOpen(id, at),
    today: closed ? t.closed : schedule.week[weekday(date)].hours,
    hasHoursToday: !!slot(id, date),
    dayIndex: weekday(date),
    nextOpening,
    nextLabel: nextOpening
      ? new Intl.DateTimeFormat(locale, {
          timeZone, weekday: "long", month: "short", day: "numeric",
          hourCycle: "h23", hour: "2-digit", minute: "2-digit",
        }).format(nextOpening)
      : "",
    uncertain,
    warning: closed ? t[closed] : uncertain ? t.special : t.warning,
  };
}
