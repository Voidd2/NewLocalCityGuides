import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { MemberLink, MemberNavigation, MemberPage } from "../src/components/guide/MemberNavigation";
import { BottomNav } from "../src/components/layout/BottomNav";
import { memberDestination, memberLanguageRedirect, memberVisit } from "../src/lib/member-navigation";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

const state = vi.hoisted(() => ({ logged: false, paid: false, failed: false, released: true, path: "/ontdek" }));
vi.mock("../src/data/video-status", () => ({ isLocationVideoPublished: () => state.released }));
vi.mock("@/lib/auth-context", () => ({
  SessionNotice: () => <p role="alert">Retry</p>,
  useAuth: () => ({ sessionError: state.failed, user: state.logged ? { id: "test" } : null, isLoggedIn: state.logged, hasGuide: state.paid }),
}));
vi.mock("@/i18n/navigation", () => ({ Link: "a", useRouter: () => ({}), usePathname: () => state.path }));

function view(logged: boolean, paid: boolean, locale: "nl" | "en" | "de" = "nl", path = "/ontdek") {
  Object.assign(state, { logged, paid, path });
  return renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={{ nl, en, de }[locale]} timeZone="Europe/Amsterdam">
      <MemberNavigation>
        <MemberPage>
          <MemberLink href="/trial">Register now</MemberLink>
          <MemberLink href="/city-guide-leiden">Plan</MemberLink>
          <MemberLink href="/leiden-tours">Tours</MemberLink>
        </MemberPage>
        <BottomNav />
      </MemberNavigation>
    </NextIntlClientProvider>,
  );
}

describe("saved account language on arrival", () => {
  it("uses the account locale for both kinds of dashboard entry without forwarding public parameters", () => {
    for (const paid of [true, false]) {
      const visit = memberVisit(null, "reader", "/", "nl", "en");
      const target = memberDestination("/", paid);
      expect(memberLanguageRedirect(visit, target.href, "?next=https://example.org", "#how")).toBe("/en/dashboard");
    }
  });
  it.each([
    ["/account", "", ""], ["/dashboard", "?welcome=1", ""], ["/trial", "", "#stop"],
    ["/films", "?film=L023", "#player"], ["/plan", "?start=L001&resume=1", "#map"],
  ])("aligns a direct %s visit once and keeps the selected film or stop", (path, query, hash) => {
    const visit = memberVisit(null, "reader", path, "nl", "en");
    expect(memberLanguageRedirect(visit, null, query, hash)).toBe("/en" + path + query + hash);
    const aligned = memberVisit(visit, "reader", path, "en", "en");
    expect(memberLanguageRedirect(aligned, null, query, hash)).toBeNull();
  });
  it("never restarts the current player after a save, but uses that language for the next page", () => {
    const visit = memberVisit(null, "reader", "/trial", "nl", "nl");
    const playing = memberVisit(visit, "reader", "/trial", "nl", "de");
    expect(playing).toBe(visit);
    expect(memberLanguageRedirect(playing, null, "", "")).toBeNull();
    const next = memberVisit(playing, "reader", "/account", "nl", "de");
    expect(memberLanguageRedirect(next, null, "", "")).toBe("/de/account");
    const other = memberVisit(next, "visitor", "/account", "nl", null);
    expect(memberLanguageRedirect(other, null, "", "")).toBeNull();
  });
  it("leaves login, signup and anonymous visits in control of their own destinations", () => {
    expect(memberVisit(null, "reader", "/login", "nl", "en")).toBeNull();
    expect(memberVisit(null, undefined, "/films", "nl", "en")).toBeNull();
  });
});

describe("member navigation", () => {
  it("keeps crawlable public links for visitors", () => {
    const html = view(false, false);
    expect(html).toContain('href="/city-guide-leiden"');
    expect(html).toContain('href="/leiden-tours"');
    expect(html).toContain("Register now");
    expect(html).not.toContain('aria-haspopup="dialog"');
  });
  it.each(["nl","en","de"] as const)("replaces guest navigation after login in %s", locale => {
    const html = view(true, false, locale);
    expect(html).not.toMatch(/Register now|href="\/(?:city-guide-leiden|leiden-tours|login)?"/);
    expect(html).toContain('href="/dashboard"');
    expect(html).toContain('href="/ontdek"');
    expect(html).toContain('href="/trial"');
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(4);
  });
  it.each(["/my-routes", "/my-routes/abc", "/routes/custom"])("opens the right explanation for a saved link to %s", path => {
    const html = view(true, false, "nl", path);
    expect(html).toContain("Je wandelroute door Leiden");
    expect(html).toContain("Terug naar dashboard");
    expect(memberDestination(path, true)).toEqual({ href: path });
    expect(memberDestination("/routes/centrum-route", false)).toEqual({ href: "/routes/centrum-route" });
  });
  it.each(["/leiden-tours", "/city-guide-leiden", "/pricing", "/routes", "/ontdek"])("preserves the public content of %s when session status is unreachable", path => {
    try {
      for (const locale of ["nl", "en", "de"] as const) {
        state.failed = false;
        const visitor = view(false, false, locale, path);
        expect(visitor).toContain("Register now");
        state.failed = true;
        expect(view(false, false, locale, path)).toBe(visitor);
      }
    } finally { state.failed = false; }
  });
  it.each(["/plan", "/routes/custom", "/films", "/my-routes", "/my-routes/abc", "/map"])("still requires a session check for %s without a known account", path => {
    state.failed = true;
    try {
      const html = view(false, false, "nl", path);
      expect(html).toContain("Retry");
      expect(html).not.toContain("Register now");
    } finally { state.failed = false; }
  });
  it.each(["/plan", "/routes", "/films", "/ontdek", "/my-routes/abc", "/map", "/leiden-tours", "/city-guide-leiden", "/pricing"])("avoids a false upgrade request when a session check fails on %s", path => {
    state.failed = true;
    try {
      const html = view(true, false, "nl", path);
      expect(html).toContain("Retry");
      expect(html).not.toContain("Voor deze functie");
      expect(html).not.toContain('aria-haspopup="dialog"');
    } finally { state.failed = false; }
  });
  it("keeps the original starting point and map target with full access", () => {
    const html = view(true, true);
    expect(html).toContain('href="/plan"');
    expect(html).toContain('href="/films"');
    expect(html).not.toMatch(/Register now|aria-haspopup="dialog"|href="\/trial"/);
    for (const href of ["/map?place=L024", "/plan?start=L023"]) {
      expect(memberDestination(href, true)).toEqual({ href });
      expect(memberDestination(href, false).feature).toBeTruthy();
    }
  });
  it("keeps a trial account in the app on direct visits to the day planner", () => {
    const html = view(true, false, "nl", "/city-guide-leiden");
    expect(html).toContain("Plan je eigen dag");
    expect(html).not.toContain("Register now");
    expect(memberDestination("/", false).href).toBe("/dashboard");
    expect(memberDestination("/#how", true).href).toBe("/dashboard");
  });
  it.each(["nl", "de", "en"] as const)("shows the introduction price and the opt-in before the guide features in %s", locale => {
    const html = view(true, false, locale, "/pricing");
    const price = locale === "en" ? "6.99" : "6,99";
    expect(html).toContain(price);
    expect(html.indexOf(price)).toBeLessThan(html.indexOf("<ul>"));
    expect(html).toContain({ nl: "12 weken", en: "12 weeks", de: "12 Wochen" }[locale]);
    expect(html).not.toMatch(/16[.,]99|href="\/login/);
    expect(view(true, true, locale, "/pricing")).not.toContain(price);
  });
  it.each(["nl","en","de"] as const)("explains separate ticket costs without promising unconfirmed discounts in %s", locale => {
    for (const path of ["/plan", "/routes", "/map", "/pricing"]) {
      const html = view(true, false, locale, path);
      expect(html.split("</ul>")[0]).toContain({ nl, en, de }[locale].pricing.extras);
      expect(html).not.toMatch(/korting|discount|Rabatt|Er zijn nog geen acties|No offers are active yet|Derzeit gibt es keine Angebote/i);
      expect(html).toContain('href="/trial"');
      expect(html.indexOf("6" + (locale === "en" ? "." : ",") + "99")).toBeLessThan(html.indexOf("<ul>"));
    }
  });
  it("uses the story instead of a broken trial link when films are withdrawn", () => {
    state.released = false;
    try {
      const html = view(true, false, "nl", "/pricing");
      expect(html).toContain('href="/sample?view=story"');
      expect(html).not.toMatch(/20 films|href="\/trial"/);
    } finally { state.released = true; }
  });
});
