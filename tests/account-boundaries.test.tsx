import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { PaywallGuard } from "../src/components/auth/PaywallGuard";
import { TrialWalk } from "../src/components/trial/TrialWalk";
import en from "../messages/en.json";

const state = vi.hoisted(() => ({ isLoggingOut: false, logoutFailed: false, sessionError: false }));
vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({ ...state, hasGuide: true, isLoggedIn: true, user: { id: "reader" } }),
  SessionNotice: ({ retryLogout }: { retryLogout?: boolean }) => state.logoutFailed || state.sessionError
    ? <p role="alert">{retryLogout ? "Retry sign-out" : "Check account"}</p> : null,
}));
vi.mock("@/components/guide/GuideGate", () => ({ GuideGate: () => <p>Upgrade</p> }));
vi.mock("@/lib/use-walking-network", () => ({ loadWalkingNetwork: vi.fn() }));
vi.mock("@/i18n/navigation", () => ({ useRouter: () => ({}), Link: "a" }));
vi.mock("../src/components/guide/MemberNavigation", () => ({ DashboardBack: () => <span>Account</span>, MemberLink: "a" }));
vi.mock("../src/components/location/GuideFilm", () => ({ GuideFilm: () => null }));
vi.mock("../src/components/map/Directions", () => ({ Directions: () => null }));

describe("sign-out across an already open trial or a paid guide", () => {
  it.each(["isLoggingOut", "logoutFailed", "sessionError"])("hides private content during %s", flag => {
    Object.assign(state, { isLoggingOut: false, logoutFailed: false, sessionError: false, [flag]: true });
    const page = renderToStaticMarkup(<NextIntlClientProvider locale="en" messages={en} timeZone="Europe/Amsterdam">
      <PaywallGuard>Current walk</PaywallGuard>
      <TrialWalk />
    </NextIntlClientProvider>);
    expect(page).not.toContain("Current walk");
    expect(page).not.toContain("Upgrade");
    if (flag === "logoutFailed") expect(page.match(/Retry sign-out/g)).toHaveLength(2);
    if (flag === "isLoggingOut") expect(page).not.toContain("Account");
  });
});
