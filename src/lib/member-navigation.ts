import type { Locale } from "../i18n/config";

export type GuideFeature = "map" | "plan" | "routes" | "guide";

type Visit = { owner: string; path: string; locale: Locale; language: Locale | null };

// Only align the URL on entry. A new subtitle choice must not remount a playing
// video. Login owns its own redirect, including the welcome film after signup.
export function memberVisit(previous: Visit | null, owner: string | undefined, path: string, locale: Locale,
  language: Locale | null): Visit | null {
  if (!owner || path === "/login") return null;
  if (previous?.owner === owner && previous.path === path && previous.locale === locale) return previous;
  return { owner, path, locale, language };
}

export function memberLanguageRedirect(visit: Visit | null, redirect: string | null, search: string, hash: string) {
  if (!visit?.language || visit.language === visit.locale) return null;
  // Use only our route as the destination, never a URL from a query parameter.
  return "/" + visit.language + (redirect ?? visit.path + search + hash);
}

// Only remap known entry points. Never use a query parameter as a redirect.
export function memberDestination(href: string, paid: boolean): { href: string; feature?: GuideFeature } {
  const path = href.split(/[?#]/, 1)[0];
  if (!paid && (path === "/my-routes" || path.startsWith("/my-routes/") || path === "/routes/custom")) {
    return { href: "/pricing", feature: "routes" };
  }
  switch (path) {
    case "/": return { href: "/dashboard" };
    case "/leiden":
    case "/leiden/things-to-do":
    case "/leiden/places": return { href: "/ontdek" };
    case "/pricing": return paid ? { href: "/account" } : { href: "/pricing", feature: "guide" };
    case "/city-guide-leiden":
    case "/plan": return paid ? { href: path === "/plan" ? href : "/plan" } : { href: "/pricing", feature: "plan" };
    case "/leiden-tours":
    case "/routes": return paid ? { href: "/routes" } : { href: "/pricing", feature: "routes" };
    case "/map": return paid ? { href } : { href: "/pricing", feature: "map" };
    case "/trial": return { href: paid ? "/films" : "/trial" };
    default: return { href };
  }
}
