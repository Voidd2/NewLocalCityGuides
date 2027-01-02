import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccountPage } from "../src/components/account/AccountPage";
import { Dashboard } from "../src/components/dashboard/Dashboard";
import { FilmLibraryLink } from "../src/components/location/FilmLibraryLink";
import { locales, type Locale } from "../src/i18n/config";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

const state = vi.hoisted(() => ({ isLoggedIn: true, sessionError: false, hasGuide: false, released: true }));
vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({ ...state, user: state.isLoggedIn ? { name: "Sam", email: "sam@example.invalid" } : null }),
  SessionNotice: () => null,
}));
vi.mock("@/lib/saved-routes", () => ({}));
vi.mock("@/components/ontdek/PlaceCard", () => ({ useFavourites: () => new Set() }));
vi.mock("@/components/routes/RouteCards", () => ({ RouteCards: () => null }));
vi.mock("@/components/location/guide-copy", () => import("../src/components/location/guide-copy"));
vi.mock("@/components/location/FilmLibraryLink", () => import("../src/components/location/FilmLibraryLink"));
vi.mock("@/i18n/navigation", () => ({ Link: "a", useRouter: () => ({}) }));
vi.mock("@/data/published-videos", () => import("../src/data/published-videos"));
vi.mock("@/data/video-status", () => import("../src/data/video-status"));
vi.mock("../src/data/published-videos", async () => {
  const { filmLengths } = await import("../src/data/film-selection");
  return {
    get publishedVideos() {
      return state.released
        ? Object.fromEntries(Object.entries(filmLengths).map(([id, durationSeconds]) => [id, { durationSeconds }]))
        : {};
    },
  };
});

function render(child: ReactElement, locale: Locale = "nl") {
  return renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={{ nl, en, de }[locale]} timeZone="Europe/Amsterdam">
      {child}
    </NextIntlClientProvider>,
  );
}

describe("film navigation", () => {
  beforeEach(() => {
    Object.assign(state, { isLoggedIn: true, sessionError: false, hasGuide: false, released: true });
  });

  it.each(locales)("links both account pages to the published films in %s, with or without a guide", (locale) => {
    for (const hasGuide of [false, true]) {
      state.hasGuide = hasGuide;
      for (const Page of [AccountPage, Dashboard]) {
        const html = render(<Page />, locale);
        expect(html).toContain(hasGuide ? 'href="/films"' : 'href="/trial"');
        expect(html).toContain(hasGuide ? { nl: "Bekijk alle 20 films", en: "Watch all 20 films", de: "Alle 20 Filme ansehen" }[locale] : { nl: "Mijn proefwandeling", en: "My trial walk", de: "Mein Probespaziergang" }[locale]);
        expect(html).not.toMatch(/<video|<audio|\/api\/premium\/media/);
      }
    }
  });

  it.each(locales)("only opens other stops with guide access in %s", (locale) => {
    expect(render(<FilmLibraryLink id="L023" />, locale)).toBe("");
    expect(render(<FilmLibraryLink id="L001" />, locale)).toBe("");
    state.hasGuide = true;
    const html = render(<FilmLibraryLink id="L023" />, locale);
    expect(html).toContain('href="/films?film=L023"');
    expect(html).toContain({ nl, en, de }[locale].location.watchVideo);
    expect(html).toContain("71 s");
    expect(render(<FilmLibraryLink id="L004" />, locale)).toBe("");
  });

  it.each([{ isLoggedIn: false }, { sessionError: true }, { released: false }])("hides unavailable links with %o", (flags) => {
    Object.assign(state, flags);
    expect(render(<FilmLibraryLink />)).toBe("");
    expect(render(<FilmLibraryLink id="L023" />)).toBe("");
  });
});
