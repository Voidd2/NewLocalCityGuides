import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccountPage } from "../src/components/account/AccountPage";
import { Dashboard } from "../src/components/dashboard/Dashboard";
import { locales, type Locale } from "../src/i18n/config";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

const state = vi.hoisted(() => ({
  hasPaid: false, isLoading: false, sessionError: false, isLoggingOut: false, logoutFailed: false, published: true,
}));
vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({ ...state, isLoggedIn: true, user: { id: "1", name: "Rosa Test", email: "rosa@example.invalid" } }),
  authFeedback: { nl: { signingOut: "Uitloggen…" } },
  SessionNotice: () => <div role="alert" />,
}));
vi.mock("@/lib/saved-routes", () => ({}));
vi.mock("@/components/ontdek/PlaceCard", () => ({ useFavourites: () => new Set() }));
vi.mock("@/components/routes/RouteCards", () => ({ RouteCards: () => null }));
vi.mock("@/components/location/guide-copy", () => import("../src/components/location/guide-copy"));
vi.mock("@/data/video-status", () => ({ isLocationVideoPublished: () => state.published }));
vi.mock("@/data/published-videos", () => ({ publishedVideos: { WELCOME: {} } }));
vi.mock("@/components/location/FilmLibraryLink", () => import("../src/components/location/FilmLibraryLink"));
vi.mock("@/i18n/navigation", () => ({ Link: "a", useRouter: () => ({}) }));

function render(Page: typeof Dashboard, locale: Locale = "nl") {
  return renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={{ nl, en, de }[locale]} timeZone="Europe/Amsterdam">
      <Page />
    </NextIntlClientProvider>,
  );
}

describe("private walking dashboard", () => {
  beforeEach(() => {
    Object.assign(state, { hasPaid: false, isLoading: false, sessionError: false, isLoggingOut: false, logoutFailed: false, published: true });
  });

  it.each(locales)("points free members at the trial, with practical day tips in %s", (locale) => {
    const home = render(Dashboard, locale);
    const account = render(AccountPage, locale);
    for (const page of [home, account]) {
      expect(page.match(/href="\/trial"/g)).toHaveLength(1);
      expect(page).toContain('href="/pricing"');
      expect(page).not.toMatch(/href="\/(plan|routes\/custom|my-routes|map|sample)"/);
    }
    expect(home).toContain({ nl: "Ik ben er", en: "Arrived", de: "Ich bin da" }[locale]);
    expect(home).not.toContain("rosa@example.invalid");
    for (const path of ["/account", "/blog/leiden-with-children", "/blog/best-museums-leiden", "/activiteiten", "/city-guide-leiden"]) {
      expect(home).toContain(`href="${path}"`);
    }
    expect(account).toContain("rosa@example.invalid");
    expect(account).toContain('href="/dashboard"');
    expect(account).toContain('href="/privacy/newsletter"');
  });

  it("falls back to the public introduction when films are unavailable", () => {
    state.published = false;
    for (const page of [render(Dashboard), render(AccountPage)]) {
      expect(page).toContain('href="/sample"');
      expect(page).not.toContain('href="/trial"');
    }
  });

  it("keeps the planner and saved routes available with a guide", () => {
    state.hasPaid = true;
    for (const page of [render(Dashboard), render(AccountPage)]) {
      expect(page).toContain('href="/plan"');
      expect(page).toContain('href="/my-routes"');
      expect(page).toContain('href="/routes/custom"');
      expect(page).not.toContain('href="/trial"');
    }
  });

  it.each(["isLoading", "sessionError", "isLoggingOut", "logoutFailed"] as const)(
    "hides retained profile and route data during %s",
    (flag) => {
      state.hasPaid = true;
      state[flag] = true;
      for (const page of [render(Dashboard), render(AccountPage)]) {
        expect(page).not.toMatch(/Rosa|rosa@example.invalid|my-routes|routes\/custom|\/plan/);
        if (flag === "logoutFailed") expect(page).toContain(nl.common.logout);
        if (flag === "sessionError" || flag === "logoutFailed") expect(page).toContain('role="alert"');
      }
    },
  );
});
