import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoginPage } from "../src/components/dashboard/LoginPage";
import { registerNewsletter } from "../src/components/dashboard/registration-newsletter";
import { locales, type Locale } from "../src/i18n/config";
import { loginDestination } from "../src/lib/login-destination";
import { consentVersion, newsletterCopy } from "../src/lib/newsletter-copy";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

const state = vi.hoisted(() => ({ next: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams({ next: state.next }) }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({ isLoggedIn: false, isLoading: false }),
  authFeedback: { nl: {}, en: {}, de: {} },
  SessionNotice: () => null,
}));
vi.mock("@/data/video-status", () => ({ isLocationVideoPublished: () => true }));
vi.mock("@/lib/newsletter-copy", () => import("../src/lib/newsletter-copy"));
vi.mock("@/lib/login-destination", () => import("../src/lib/login-destination"));
vi.mock("@/i18n/navigation", () => ({ Link: "a", useRouter: () => ({}) }));

const messages = { nl, en, de };
function render(locale: Locale, next: string) {
  state.next = next;
  return renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Europe/Amsterdam">
      <LoginPage />
    </NextIntlClientProvider>,
  );
}

describe("trial login", () => {
  it("only allows the exact trial path, with an optional locale prefix", () => {
    expect(loginDestination("/trial")).toBe("/trial");
    for (const locale of locales) expect(loginDestination(`/${locale}/trial`)).toBe("/trial");
    for (const next of ["/trial/extra", "/trial#x", "/trial?next=/films", "//trial", "/trial/"]) {
      expect(loginDestination(next)).toBe("/dashboard");
    }
  });

  it.each(locales)("offers registration first and one optional unchecked consent in %s", (locale) => {
    const html = render(locale, "/trial");
    expect(html).toContain('name="name"');
    expect(html).toMatch(/<select[^>]*name="language"[^>]*required/);
    expect(html).toMatch(/<option[^>]*value=""[^>]*selected/);
    for (const language of locales) expect(html).toContain(`value="${language}"`);
    expect(html).toContain("new-password");
    expect(html).toContain(messages[locale].login.backToLogin);
    expect(html).toContain(newsletterCopy[locale].consent);
    expect(html).toContain('href="/privacy#newsletter"');
    expect(html).toContain('href="/privacy/newsletter"');
    const checks = html.match(/<input[^>]*type="checkbox"[^>]*>/g);
    expect(checks).toHaveLength(1);
    expect(checks?.[0]).toContain('name="consent"');
    expect(checks?.[0]).not.toMatch(/checked|required/);
  });

  it.each(["", "/plan?start=L023", "/films", "/trial?next=/other"])("opens normal sign-in for %s", (next) => {
    const html = render("nl", next);
    expect(html).toContain("current-password");
    expect(html).not.toContain('name="language"');
    expect(html).toContain(nl.login.createAccount);
    expect(html).not.toContain('type="checkbox"');
  });
});

describe("optional marketing on registration", () => {
  const owner = crypto.randomUUID();
  afterEach(() => vi.unstubAllGlobals());

  it("does not submit without an account, explicit consent and registration", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await registerNewsletter("login", owner, true, "nl");
    await registerNewsletter("register", owner, false, "en");
    await registerNewsletter("register", undefined, true, "de");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("submits only newsletter data, including the displayed consent version", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ ok: true }, { status: 202 }));
    vi.stubGlobal("fetch", fetch);
    expect(await registerNewsletter("register", owner, true, "de")).toBe("accepted");
    expect(fetch).toHaveBeenCalledExactlyOnceWith("/api/newsletter", expect.objectContaining({
      method: "POST", credentials: "same-origin", redirect: "error",
    }));
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      owner, consent: true, source: "account", version: consentVersion, locale: "de",
    });
  });

  it("reports failed or uncertain signups without rejecting the login", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json({ error: "rate_limit" }, { status: 429 }))
      .mockResolvedValueOnce(new Response("offline"))
      .mockRejectedValueOnce(new Error("timeout"));
    vi.stubGlobal("fetch", fetch);
    for (let attempt = 0; attempt < 3; attempt++) {
      expect(await registerNewsletter("register", owner, true, "nl")).toBe("unconfirmed");
    }
  });
});
