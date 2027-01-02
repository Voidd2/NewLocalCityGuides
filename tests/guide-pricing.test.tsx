import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createTranslator, NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { locales, type Locale } from "../src/i18n/config";
import { formatGuidePrice } from "../src/lib/product";
import { loginDestination } from "../src/lib/login-destination";
import { HeroSection } from "../src/components/home/HeroSection";
import { HowItWorks } from "../src/components/home/HowItWorks";
import { homeFaq } from "../src/components/home/home-faq";
import { PricingPage } from "../src/components/pricing/PricingPage";
import { GuideGate } from "../src/components/guide/GuideGate";
import { GuideInterest } from "../src/components/guide/GuideInterest";
import { TrialGuideLink } from "../src/components/trial/TrialWalk";
import { filmCopy } from "../src/components/location/film-copy";
import { trialCopy } from "../src/components/trial/copy";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

const state = vi.hoisted(() => ({ logged: false, paid: false, released: true, isLoggingOut: false, email: "", sessionError: false }));
vi.mock("../src/data/video-status", () => ({ isLocationVideoPublished: () => state.released }));
vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({ user: state.logged ? { id: "reader", email: state.email } : null,
    isLoggedIn: state.logged, hasGuide: state.paid, isLoggingOut: state.isLoggingOut, sessionError: state.sessionError }),
  SessionNotice: () => <p role="alert">Retry</p>,
}));
vi.mock("@/i18n/navigation", () => ({ Link: "a", useRouter: () => ({}), usePathname: () => "/plan" }));
vi.mock("@/lib/product", () => import("../src/lib/product"));
vi.mock("@/components/location/film-copy", () => import("../src/components/location/film-copy"));
vi.mock("@/lib/use-walking-network", () => ({ loadWalkingNetwork: vi.fn() }));
vi.mock("../src/components/location/GuideFilm", () => ({ GuideFilm: () => null }));
vi.mock("../src/components/map/Directions", () => ({ Directions: () => null }));

describe.each(locales)("Leiden guide before sales open · %s", (locale: Locale) => {
  const messages = { nl, en, de }[locale];
  const price = formatGuidePrice(locale);
  const faq = () => homeFaq(locale, createTranslator({ locale, messages, namespace: "home" }));
  const render = (element: ReactNode) => renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="Europe/Amsterdam">
      {element}
    </NextIntlClientProvider>,
  );
  beforeEach(() => {
    Object.assign(state, { logged: false, paid: false, released: true, isLoggingOut: false, email: "", sessionError: false });
  });

  it("preserves public route previews during a status outage and keeps private views closed", () => {
    const html = render(<GuideGate compact />);
    expect(html).toContain('href="/pricing"');
    state.sessionError = true;
    expect(render(<GuideGate compact />)).toEqual(html);
    expect(render(<GuideGate />)).toContain("Retry");
    state.logged = true;
    expect(render(<GuideGate compact />)).toContain("Retry");
    expect(render(<GuideGate compact />)).not.toContain('href="/pricing"');
  });

  it("only exposes the local test provider in an opted-in dev session with a disposable fixture", () => {
    const link = "http://127.0.0.1:3272/" + locale;
    const offer = () => render(<GuideInterest locale={locale} />);
    state.logged = true;
    state.email = "cws-checkout-111111111111@local.test";
    try {
      vi.stubEnv("NEXT_PUBLIC_CWS_CHECKOUT_DEMO", "1");
      vi.stubEnv("NODE_ENV", "production");
      expect(offer()).not.toContain(link);
      vi.stubEnv("NODE_ENV", "development");
      expect(offer()).toContain(link);
      state.email = "visitor@example.test";
      expect(offer()).not.toContain(link);
      state.email = "cws-checkout-111111111111@local.test";
      vi.stubEnv("NEXT_PUBLIC_CWS_CHECKOUT_DEMO", "0");
      expect(offer()).not.toContain(link);
    } finally { vi.unstubAllEnvs(); }
  });

  it("leads guests straight to trial registration and explains the price per person", () => {
    const hero = render(<HeroSection />);
    const pricing = render(<PricingPage count={44} />);
    const gate = render(<GuideGate />);
    for (const html of [hero, pricing, gate, render(<HowItWorks />)]) {
      expect(html).toContain('href="/login?next=/trial"');
      expect(html).toContain(messages.guideGate.trial);
      expect(html).not.toMatch(/checkout|\/payment|Gids kopen|Buy the guide|Stadtführer kaufen|7[.,]99|13[.,]98|16[.,]99/);
    }
    for (const html of [hero, pricing]) {
      expect(html).toContain(messages.pricing.trialAccess);
      expect(html).toContain(messages.pricing.estimate);
      expect(html).toContain(price);
      expect(html).toContain(messages.pricing.perPerson);
    }
    const action = faq()[1].action!;
    expect(loginDestination(new URL(action.href, "https://example.test").searchParams.get("next"))).toBe("/trial");
    expect(faq()[1].answer).toBe(filmCopy[locale].note);
    expect(hero).toContain(messages.pricing.availability);
    expect(hero).toContain('href="/pricing"');
    expect(pricing).toContain(messages.guideGate.sales);
    expect(pricing).toContain('href="/sample?view=story"');
    expect(pricing).toContain(messages.tickets.a1);
    expect(pricing.indexOf('href="/activiteiten"')).toBeGreaterThan(pricing.indexOf(messages.tickets.a1));
    expect(pricing.match(/href="\/login\?next=\/trial"/g)).toHaveLength(1);
  });

  it("returns members to their existing trial with a qualified offer and no second registration", () => {
    state.logged = true;
    for (const html of [render(<HeroSection />), render(<GuideGate />)]) {
      expect(html).toContain('href="/trial"');
      expect(html).not.toContain('href="/login');
    }
    const offer = render(<TrialGuideLink locale={locale} hasGuide={false} />);
    expect(offer).toContain('href="/pricing"');
    expect(offer).toContain(trialCopy[locale].price(price));
    expect(offer).not.toContain('href="/plan"');
    expect(render(<GuideInterest locale={locale} />)).toContain(price);
    state.isLoggingOut = true;
    expect(render(<GuideInterest locale={locale} />)).toBe("");
  });

  it("takes members with guide access to the planner without an upsell", () => {
    state.logged = state.paid = true;
    const after = render(<TrialGuideLink locale={locale} hasGuide />);
    for (const html of [render(<HeroSection />), render(<PricingPage count={44} />), after]) {
      expect(html).toContain('href="/plan"');
      expect(html).not.toContain(price);
      expect(html).not.toMatch(/href="\/(pricing|trial|login)/);
    }
    expect(render(<GuideInterest locale={locale} />)).toBe("");
  });

  it("shows a no-account reading option when the release switch is off", () => {
    state.released = false;
    for (const html of [render(<HeroSection />), render(<PricingPage count={44} />), render(<GuideGate />), render(<HowItWorks />)]) {
      expect(html).toContain('href="/sample?view=story"');
      expect(html).toContain(messages.pricing.readSample);
      expect(html).not.toContain("/trial");
      expect(html).not.toContain(messages.pricing.trialAccess);
    }
    expect(faq()[1].answer).toBe(messages.home.filmsOff);
    expect(faq()[1].action?.href).toBe("/sample?view=story");
    expect(faq()[3].answer).toBe(messages.home.accountWithoutFilms);
  });
});
