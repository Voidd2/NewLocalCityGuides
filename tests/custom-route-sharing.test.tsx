import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CustomRoutePage from "../src/app/[locale]/routes/custom/page";
import { locations } from "../src/data/locations";
import { guideProgress } from "../src/lib/guide-progress";
import { locales, type Locale } from "../src/i18n/config";
import { guideCopy } from "../src/components/location/guide-copy";
import nl from "../messages/nl.json";
import en from "../messages/en.json";
import de from "../messages/de.json";

const state = vi.hoisted(() => ({ link: "", requesting: false }));
vi.mock("next-intl/server", () => ({ setRequestLocale: vi.fn() }));
vi.mock("@/lib/seo", () => ({ createPageMetadata: vi.fn() }));
vi.mock("@/data/locations", () => import("../src/data/locations"));
vi.mock("@/components/guide/ProtectedGuide", () => ({ ProtectedGuide: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("@/components/custom-route/CustomRouteBuilder", () => import("../src/components/custom-route/CustomRouteBuilder"));
vi.mock("@/components/guide/GuideData", () => ({ useGuideData: () => ({ locations }) }));
vi.mock("@/components/location/guide-copy", () => import("../src/components/location/guide-copy"));
vi.mock("@/data/video-status", () => ({ isLocationVideoPublished: () => false }));
vi.mock("@/lib/guide-navigation", () => import("../src/lib/guide-navigation"));
vi.mock("@/lib/route-engine", () => import("../src/lib/route-engine"));
vi.mock("@/lib/use-walking-network", () => ({ useWalkingNetwork: () => ({ graph: null }) }));
vi.mock("@/lib/saved-routes", () => ({ saveRoute: vi.fn() }));
vi.mock("@/lib/use-geolocation", () => ({ useGeolocation: () => ({
  enabled: state.requesting, status: state.requesting ? "requesting" : "idle",
}) }));
vi.mock("@/components/sharing/ShareButton", () => ({ ShareButton: ({ url }: { url: string }) => {
  state.link = url;
  return null;
} }));
vi.mock("@/components/activiteiten/AdvanceTickets", () => import("../src/components/activiteiten/AdvanceTickets"));
vi.mock("@/data/affiliate-offers", () => import("../src/data/affiliate-offers"));
vi.mock("@/lib/auth-context", () => ({ useAuth: () => ({ user: null, isLoading: false }) }));
vi.mock("@/i18n/navigation", () => ({ useRouter: () => ({}) }));

const messages = { nl, en, de };
async function render(query: { stops: string | string[]; name?: string | string[] }, locale: Locale = "en") {
  const page = await CustomRoutePage({ params: Promise.resolve({ locale }), searchParams: Promise.resolve(query) });
  return renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Europe/Amsterdam">
      {page}
    </NextIntlClientProvider>,
  );
}

describe("shared walk in the route builder", () => {
  beforeEach(() => { state.link = ""; state.requesting = false; });

  it("round-trips the full collection and a 160-character name within server limits", async () => {
    const ids = locations.map(place => place.id);
    expect(ids.length).toBeGreaterThan(20);
    const name = "Leiden & familie / ".padEnd(158, "x") + "🚶";
    await render({ stops: ["unknown", ...ids, ...ids].join(","), name: name + "overflow" });
    const query = new URL(state.link, "https://example.test").searchParams;
    const locationIds = query.get("stops")!.split(",");
    expect(query.get("name")).toBe(name);
    expect([...locationIds].sort()).toEqual([...ids].sort());
    expect(locationIds[0]).toBe(ids[0]);
    expect(guideProgress.safeParse({ owner: "alice", revision: 1, routes: [{
      id: crypto.randomUUID(), name: query.get("name"), locationIds,
      arrivedLocationIds: [], createdAt: new Date().toISOString(),
    }] }).success).toBe(true);
  });

  it("does not split an emoji at the limit or trust repeated query keys", async () => {
    const name = "a".repeat(159);
    await render({ stops: "L010,L029", name: name + "🚶" });
    expect(new URL(state.link, "https://example.test").searchParams.get("name")).toBe(name);
    state.link = "";
    const page = await render({ stops: ["L010", "L029"], name: ["one", "two"] });
    expect(state.link).toBe("");
    expect(page).not.toContain('data-advance-tickets=""');
  });

  it.each(locales)("shows tickets and allows stopping GPS before departure in %s", async locale => {
    state.requesting = true;
    const page = await render({ stops: "L001,L010,L029" }, locale);
    expect(page.indexOf(guideCopy[locale].stopGps)).toBeGreaterThan(-1);
    expect(page.indexOf(guideCopy[locale].stopGps)).toBeLessThan(page.indexOf('id="choice-L001"'));
    expect(page).toContain(messages[locale].customRoute.locating);
    expect(page).toContain('href="#route-tickets"');
    const card = page.slice(page.indexOf('id="choice-L029"')).split('id="choice-')[1];
    expect(card).toContain('data-product="L029"');
    expect(card).toMatch(/aria-expanded="false"[^>]+min-h-11[^>]+scroll-margin-block-end/);
    expect(page).toContain("cws_planner_t416619_" + locale);
  });
});
