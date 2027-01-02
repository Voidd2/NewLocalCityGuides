import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { locales } from "../src/i18n/config";
import { betaMessages } from "../src/i18n/beta-messages";
import { sessionGuide } from "../src/lib/beta";
import { HeroSection } from "../src/components/home/HeroSection";
import { PricingPage } from "../src/components/pricing/PricingPage";
import { StoryPreview } from "../src/components/location/StoryPreview";
import { GuideGate } from "../src/components/guide/GuideGate";
import { trialEntry } from "../src/components/guide/trial-entry";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

vi.hoisted(() => {
  vi.stubEnv("NEXT_PUBLIC_LEIDEN_FILMS", "1");
  vi.stubEnv("NEXT_PUBLIC_CWS_BETA", "1");
});
vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({ isLoggedIn: false, hasGuide: false, user: null, sessionError: false }),
  SessionNotice: () => null,
}));
vi.mock("@/lib/product", () => import("../src/lib/product"));
vi.mock("@/components/location/film-copy", () => import("../src/components/location/film-copy"));
vi.mock("@/i18n/navigation", () => ({ Link: "a", useRouter: () => ({}), usePathname: () => "/plan" }));

describe.each(locales)("beta entry in %s", locale => {
  const normal = { nl, en, de }[locale];
  const beta = betaMessages(locale, normal);
  const render = (element: React.ReactNode) => renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={beta} timeZone="Europe/Amsterdam">
      {element}
    </NextIntlClientProvider>
  );
  it("explains temporary access and separate tickets without selling a subscription", () => {
    for (const html of [render(<HeroSection />), render(<PricingPage count={44} />), render(<GuideGate />)]) {
      expect(html).toContain(beta.beta.tag);
      expect(html).toContain(beta.beta.terms);
      expect(html).toContain('href="/login?next=/trial"');
      expect(html).not.toContain(normal.pricing.availability);
      expect(html).not.toMatch(/6[.,]99/);
    }
    expect(render(<PricingPage count={44} />)).toContain(beta.beta.tickets);
    expect(normal.guideGate.trial).not.toBe(beta.guideGate.trial);
    expect(trialEntry(true).href).toBe("/dashboard");
  });
  it("offers registration on the public story without exposing a stream", () => {
    const html = render(<StoryPreview excerpt="Ada" cover="/cover.webp" seconds={63} />);
    expect(html).toContain(beta.beta.tag);
    expect(html.match(/href="\/login\?next=\/trial"/g)).toHaveLength(2);
    expect(html).not.toMatch(/<video|<audio|\/api\/premium/);
    expect(html.replace(/<[^>]*>/g, "")).not.toMatch(/6[.,]99/);
  });
});

it("requires a real session grant even in a cached beta UI", () => {
  expect(sessionGuide(null)).toBe(false);
  expect(sessionGuide({ hasPaid: false })).toBe(false);
  expect(sessionGuide({ hasPaid: false, betaAccess: false })).toBe(false);
  expect(sessionGuide({ hasPaid: false, betaAccess: true })).toBe(true);
  expect(sessionGuide({ hasPaid: true })).toBe(true);
});
