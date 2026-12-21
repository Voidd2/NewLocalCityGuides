import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { MemberLink, MemberNavigation, MemberPage } from "../src/components/guide/MemberNavigation";
import { BottomNav } from "../src/components/layout/BottomNav";
import { memberDestination } from "../src/lib/member-navigation";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

const state = vi.hoisted(() => ({ logged: false, paid: false, path: "/ontdek" }));
vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({ user: state.logged ? { id: "test" } : null, isLoggedIn: state.logged, hasPaid: state.paid }),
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
    expect(html).toContain("Er zijn nog geen acties.");
    expect(html).not.toContain("Register now");
    expect(memberDestination("/", false).href).toBe("/dashboard");
    expect(memberDestination("/#how", true).href).toBe("/dashboard");
  });
});
