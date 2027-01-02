import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountPage } from "../src/components/account/AccountPage";
import { readTrialStatus, TrialInfo } from "../src/components/account/TrialSummary";
import { Dashboard } from "../src/components/dashboard/Dashboard";
import type { Walk } from "../src/lib/active-walk";
import { locales, type Locale } from "../src/i18n/config";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

const state = vi.hoisted(() => ({
  hasGuide: false, isLoading: false, sessionError: false, isLoggingOut: false, logoutFailed: false, published: true,
  activeWalk: null as Walk | null,
}));
vi.mock("../src/lib/active-walk", async (importOriginal) => ({
  ...await importOriginal<typeof import("../src/lib/active-walk")>(),
  useActiveWalk: (owner?: string) => owner === "1" ? state.activeWalk : null,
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
    Object.assign(state, { hasGuide: false, isLoading: false, sessionError: false, isLoggingOut: false, logoutFailed: false, published: true, activeWalk: null });
  });

  it.each(locales)("points free members at the trial, with practical day tips in %s", (locale) => {
    const home = render(Dashboard, locale);
    const account = render(AccountPage, locale);
    expect(home).toContain("cws_dashboard_t416619_" + locale);
    expect(home).toContain("cws_dashboard_t856364_" + locale);
    for (const page of [home, account]) {
      expect(page.match(/href="\/trial"/g)).toHaveLength(1);
      const { pricing, guideGate } = { nl, en, de }[locale];
      // The separate, locked day planner also has /pricing as a fallback URL.
      expect(page.match(new RegExp(`<a [^>]*href="/pricing"[^>]*>${guideGate.see}<`, "g"))).toHaveLength(1);
      expect(page.indexOf(guideGate.see)).toBeLessThan(page.indexOf('href="/trial"'));
      expect(page).toContain(pricing.availability);
      expect(page).toContain(pricing.estimate);
      expect(page).toContain(pricing.perPerson);
      expect(page).toContain(pricing.filmFacts);
      expect(page).not.toMatch(/Gids kopen|Buy the guide|Stadtführer kaufen|Coming soon|Binnenkort te koop|Bald erhältlich/);
      expect(page).toContain(locale === "en" ? "6.99" : "6,99");
      expect(page).not.toMatch(/16[.,]99/);
      expect(page).toContain('href="/leiden/schaapsvishandel"');
      expect(page).toContain('href="/leiden/museums/naturalis#tickets"');
      expect(page).toContain('href="/leiden/museums/museum-de-lakenhal#tickets"');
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

  it.each(locales)("shows a temporary destination without treating it as unlocked in %s", async locale => {
    const owner = "walker";
    const snapshot = { owner, stops: [{ id: "L023", name: "De Waag" }], unlockedId: null };
    vi.stubGlobal("fetch", async () => Response.json(snapshot));
    const sessionStorage = { getItem: () => JSON.stringify({ owner, id: "L023", expires: Date.now() + 5000 }) };
    vi.stubGlobal("window", { sessionStorage });
    const status = await readTrialStatus(owner, new AbortController().signal);
    expect(status).toEqual({ kind: "pending", name: "De Waag" });
    const html = render(() => <TrialInfo compact={false} status={status} />, locale);
    expect(html).toContain("De Waag");
    expect(html).toContain('href="/trial"');
    expect(html).not.toMatch(/opnieuw|Replay|erneut ansehen|api\/premium/);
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
      expect(page).not.toContain(nl.pricing.filmFacts);
    }
  });

  it("keeps the planner and saved routes available with a guide", () => {
    state.hasGuide = true;
    expect(render(Dashboard)).toContain("data-route-cards");
    for (const page of [render(Dashboard), render(AccountPage)]) {
      expect(page).toContain('href="/plan"');
      expect(page).toContain('href="/my-routes"');
      expect(page).toContain('href="/routes/custom"');
      expect(page).not.toContain('href="/trial"');
      expect(page).not.toMatch(/Gids kopen|href="\/pricing"|6,99/);
      expect(page).toContain('href="/leiden/schaapsvishandel"');
    }
  });

  it.each(locales)("allows only guide members to resume the exact planner step in %s", (locale) => {
    state.activeWalk = { ids: ["L023", "L001"], step: 1, loop: true, key: "walk", family: true, stars: ["L023"] };
    expect(render(Dashboard, locale)).not.toContain("resume=1");
    state.hasGuide = true;
    const home = render(Dashboard, locale);
    expect(home).toContain('href="/plan?resume=1"');
    expect(home).toContain("cws_dashboard_t416619_" + locale);
    expect(home).toContain("cws_dashboard_t856364_" + locale);
    expect(home).toContain("2 / 2 · ★ 1");
    expect(home).not.toContain("L023");
    state.activeWalk.step++;
    const returning = render(Dashboard, locale);
    expect(returning).not.toContain("3 / 2");
    expect(returning).toContain({ nl: "Terug naar je startpunt", en: "Return to your starting point", de: "Zurück zum Startpunkt" }[locale]);
    state.activeWalk = null;
    expect(render(Dashboard, locale)).not.toContain("resume=1");
  });

  it("keeps optional day tips below the walk, skipping visited and already offered attractions", () => {
    state.hasGuide = true;
    state.activeWalk = { ids: ["L010", "L041"], step: 1, loop: false, key: "walk", family: false };
    const active = render(Dashboard);
    expect(active).not.toContain("cws_dashboard_t416619_nl");
    expect(active.match(/cws_dashboard_t856364_nl/g)).toHaveLength(1);
    expect(active.indexOf("cws_dashboard_t856364_nl")).toBeLessThan(active.indexOf(nl.tickets.dayExtras));
    expect(active.indexOf("cws_dashboard_t390018_nl")).toBeGreaterThan(active.indexOf(nl.tickets.dayExtras));
    state.activeWalk = { ...state.activeWalk, ids: ["L001", "L032"] };
    expect(render(Dashboard).match(/cws_dashboard_t416619_nl/g)).toHaveLength(1);
  });

  it.each(locales)("hides booked-stop suggestions for visited places after backtracking in %s", locale => {
    state.hasGuide = true;
    state.activeWalk = { ids: ["L010", "L029", "L041", "L001"], step: 0, loop: true, key: "walk", visited: ["L010", "L041"] };
    const page = render(Dashboard, locale);
    expect(page).not.toContain("cws_dashboard_t416619_" + locale);
    expect(page).not.toContain("cws_dashboard_t856364_" + locale);
    expect(page).toContain('data-product="L029"');
    expect(page).toContain("cws_dashboard_t390018_" + locale);
  });

  it("keeps day suggestions below the day tips with no bookable stops remaining", () => {
    state.hasGuide = true;
    state.activeWalk = { ids: ["L010", "L001"], step: 1, loop: false, key: "walk", visited: ["L010"] };
    const page = render(Dashboard);
    expect(page).not.toContain("cws_dashboard_t416619_nl");
    const extras = page.indexOf(nl.tickets.dayExtras);
    expect(extras).toBeGreaterThan(0);
    expect(page.indexOf("cws_dashboard_t856364_nl")).toBeGreaterThan(extras);
    expect(page.indexOf("cws_dashboard_t390018_nl")).toBeGreaterThan(extras);
  });

  it.each(["isLoading", "sessionError", "isLoggingOut", "logoutFailed"] as const)(
    "hides retained profile and route data during %s",
    (flag) => {
      state.hasGuide = true;
      state[flag] = true;
      for (const page of [render(Dashboard), render(AccountPage)]) {
        expect(page).not.toMatch(/Rosa|rosa@example.invalid|my-routes|routes\/custom|\/plan/);
        if (flag === "logoutFailed") expect(page).toContain(nl.common.logout);
        if (flag === "sessionError" || flag === "logoutFailed") expect(page).toContain('role="alert"');
      }
    },
  );
});
