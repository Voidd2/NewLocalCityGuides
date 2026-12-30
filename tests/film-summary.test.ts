import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "../src/app/api/premium/film-summary/[id]/route";
import { selectedFilmIds } from "../src/data/film-selection";
import { getFilmSummary } from "../src/data/film-summaries";
import { locales } from "../src/i18n/config";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/private-response", () => import("../src/lib/private-response"));
vi.mock("@/lib/media-delivery", () => import("../src/lib/media-delivery"));
vi.mock("@/data/film-summaries", () => import("../src/data/film-summaries"));

const state = vi.hoisted(() => ({
  loggedIn: true, paid: false, released: true, chosen: null as string | null, unavailable: false,
}));
vi.mock("../src/data/published-videos", async () => {
  const { filmLengths } = await import("../src/data/film-selection");
  return {
    get publishedVideos() {
      return state.released ? Object.fromEntries(Object.keys(filmLengths).map(id => [id, {}])) : {};
    },
  };
});
vi.mock("@/lib/session-server", () => ({
  requireSession: async () => state.loggedIn
    ? { id: "guest", hasPaid: state.paid }
    : new Response(null, { status: 401 }),
}));
vi.mock("@/lib/auth-server", () => ({
  database: async () => {
    if (state.unavailable) throw new Error();
    return {
      prepare: () => ({
        bind: (owner: string) => ({
          first: async () => owner === "guest" && state.chosen ? { film_id: state.chosen } : null,
        }),
      }),
    };
  },
}));

function request(id: string, locale = "nl") {
  return GET(new Request(`https://test.invalid/api/premium/film-summary/${id}?locale=${locale}`), {
    params: Promise.resolve({ id }),
  });
}

describe("private film summaries", () => {
  beforeEach(() => {
    Object.assign(state, { loggedIn: true, paid: false, released: true, chosen: null, unavailable: false });
  });

  it.each(locales)("returns one short, distinct summary per released stop in %s", async locale => {
    state.paid = true;
    const titles = new Set<string>();
    for (const id of selectedFilmIds) {
      const response = await request(id, locale);
      expect(response.status).toBe(200);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      const result = await response.json();
      expect(result).toEqual({ owner: "guest", ...getFilmSummary(id, locale) });
      expect(result.text.length).toBeLessThanOrEqual(300);
      expect(result.text.length).toBeGreaterThan(100);
      titles.add(result.title);
    }
    expect(titles.size).toBe(selectedFilmIds.length);
  });

  it("only lets the trial read the one confirmed stop, in every language", async () => {
    expect((await request("L001")).status).toBe(403);
    state.chosen = "L001";
    for (const lang of locales) {
      const allowed = await request("L001", lang);
      expect((await allowed.json()).text).toContain("1203");
      const denied = await request("L023", lang);
      expect(denied.status).toBe(403);
      expect(await denied.json()).toEqual({ error: "access_required" });
    }
    state.loggedIn = false;
    expect((await request("L001")).status).toBe(401);
  });

  it("keeps unreleased, invalid and unavailable content private", async () => {
    state.paid = true;
    for (const id of ["WELCOME", "L999", "constructor"]) expect((await request(id)).status).toBe(404);
    expect((await request("L001", "fr")).status).toBe(400);
    state.released = false;
    expect((await request("L001")).status).toBe(404);
    state.released = true;
    state.paid = false;
    state.unavailable = true;
    expect((await request("L001")).status).toBe(503);
  });
});
