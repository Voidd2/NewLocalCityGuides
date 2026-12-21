import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountPage } from "../src/components/account/AccountPage";
import { readTrialStatus, TrialInfo } from "../src/components/account/TrialSummary";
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
vi.mock("@/components/routes/RouteCards", () => ({ RouteCards: () => <div data-route-cards /> }));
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
  afterEach(() => vi.unstubAllGlobals());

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
    expect(home).toContain({ nl: "13 haltes", en: "13 stops", de: "13 Stationen" }[locale]);
    expect(home).toContain({ nl: "Het beste van Leiden", en: "The best of Leiden", de: "Das Beste von Leiden" }[locale]);
    expect(home).not.toContain("data-route-cards");
    expect(home).not.toContain("rosa@example.invalid");
    for (const path of ["/account", "/blog/leiden-with-children", "/blog/best-museums-leiden", "/activiteiten", "/ontdek"]) {
      expect(home).toContain(`href="${path}"`);
    }
    expect(home).not.toContain('href="/city-guide-leiden"');
    expect(home).not.toContain("guideGate.trial");
    expect(account).toContain("rosa@example.invalid");
    expect(account).toContain('href="/dashboard"');
    expect(account).toContain('href="/privacy/newsletter"');
  });

  it.each(locales)("shows the arrival instruction only before a choice in %s", (locale) => {
    const arrived = { nl: "Ik ben er", en: "Arrived", de: "Ich bin da" }[locale];
    expect(render(() => <TrialInfo compact={false} status={{ kind: "available" }} />, locale)).toContain(arrived);
    expect(render(() => <TrialInfo compact={false} status={{ kind: "unknown" }} />, locale)).not.toContain(arrived);
    for (const compact of [false, true]) {
      const saved = render(() => <TrialInfo compact={compact} status={{ kind: "saved", name: "De Waag", id: "L023" }} />, locale);
      expect(saved).toContain({ nl: "Bekijk De Waag opnieuw", en: "Replay De Waag", de: "De Waag erneut ansehen" }[locale]);
      expect(saved).not.toContain(arrived);
      expect(saved.match(/href="\/trial"/g)).toHaveLength(1);
      expect(saved).not.toContain("/api/premium");
    }
  });

  it("uses only the current account’s confirmed and released stop", async () => {
    const signal = new AbortController().signal;
    const snapshot = { owner: "owner", stops: [{ id: "L023", name: "De Waag" }], unlockedId: "L023" };
    const fetch = vi.fn(async () => Response.json(snapshot));
    vi.stubGlobal("fetch", fetch);
    expect(await readTrialStatus("owner", signal)).toEqual({ kind: "saved", name: "De Waag", id: "L023" });
    expect(fetch).toHaveBeenCalledWith("/api/trial", { cache: "no-store", signal });
    expect(await readTrialStatus("other", signal)).toEqual({ kind: "changed" });
    fetch.mockResolvedValueOnce(Response.json({ ...snapshot, unlockedId: null }));
    expect(await readTrialStatus("owner", signal)).toEqual({ kind: "available" });
    fetch.mockResolvedValueOnce(Response.json({ ...snapshot, unlockedId: "L001" }));
    expect(await readTrialStatus("owner", signal)).toEqual({ kind: "unknown" });
    fetch.mockResolvedValueOnce(new Response(null, { status: 401 }));
    expect(await readTrialStatus("owner", signal)).toEqual({ kind: "changed" });
    fetch.mockRejectedValueOnce(new Error("offline"));
    expect(await readTrialStatus("owner", signal)).toEqual({ kind: "unknown" });
    state.published = false;
    expect(await readTrialStatus("owner", signal)).toEqual({ kind: "unknown" });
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
    expect(render(Dashboard)).toContain("data-route-cards");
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
