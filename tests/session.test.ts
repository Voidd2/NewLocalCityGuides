import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSessionClient } from "../src/lib/auth-context";
import { setRouteAccount } from "../src/lib/saved-routes";
import { authRetryAfter } from "../src/lib/auth-server";
import { selectedFilmIds } from "../src/data/film-selection";
import { hasGuideAccess } from "../src/lib/guide-access";
import { loginDestination } from "../src/lib/login-destination";
import { GET as trial, POST as arrive } from "../src/app/api/trial/route";
import { serveFilm } from "../src/lib/media-worker";
import { POST as login } from "../src/app/api/session/login/route";
import { POST as register } from "../src/app/api/session/register/route";
import { POST as language } from "../src/app/api/session/language/route";
import { POST as password } from "../src/app/api/session/password/route";
import { POST as remove } from "../src/app/api/session/delete/route";
import { POST as logout } from "../src/app/api/session/logout/route";
import { GET as status } from "../src/app/api/session/status/route";
import { POST as legacyLogin } from "../src/app/api/auth/login/route";
import { GET as legacyStatus } from "../src/app/api/auth/status/route";
import { GET as premiumStatus } from "../src/app/api/premium/status/route";
import { GET as routes } from "../src/app/api/premium/routes/route";
import { GET as story } from "../src/app/api/premium/stories/[id]/route";
import { GET as media, HEAD as mediaHead } from "../src/app/api/premium/media/[id]/[name]/route";
import { GET as progress, PUT as saveProgress } from "../src/app/api/premium/progress/route";

vi.mock("../src/lib/saved-routes", () => ({ setRouteAccount: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/session-server", () => import("../src/lib/session-server"));
vi.mock("@/lib/auth-server", () => import("../src/lib/auth-server"));
vi.mock("@/lib/private-response", () => import("../src/lib/private-response"));
vi.mock("@/lib/guide-progress", () => import("../src/lib/guide-progress"));
vi.mock("@/lib/media-delivery", () => import("../src/lib/media-delivery"));
vi.mock("@/data/routes", () => ({ routes: [{ id: "members-only" }] }));
vi.mock("@/data/locations", () => import("../src/data/locations"));
vi.mock("@/data/stories", () => ({
  getLocationStory: () => ({ readingText: { nl: "members-only" }, voiceOver: { en: "members-only" } }),
}));
vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));

const env = vi.hoisted(() => ({
  CWS_AUTH_DB: {},
  CWS_MEDIA: {
    head: async () => ({ etag: "release", size: 64 }),
    get: async () => ({ etag: "release", size: 64, body: new Response(new Uint8Array(64)).body }),
  },
}));
const store = vi.hoisted(() => new Map<string, {value: string; maxAge: number}>());
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: async () => ({ env }) }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => store.get(name),
    set: (cookie: {name: string; value: string; maxAge: number}) => store.set(cookie.name, cookie),
  }),
}));

const user = {
  id: "local", name: "Visitor", email: "local@example.test", hasPaid: true, city: "leiden", progressEnabled: true, language: "nl",
};

function post(path: string, data: unknown, origin = "https://local.test") {
  return new Request("https://local.test/api/session/" + path, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify(data),
  });
}

describe("session route compatibility", () => {
  let db: DatabaseSync;
  beforeEach(() => {
    store.clear();
    db = new DatabaseSync(":memory:");
    db.exec(readFileSync("scripts/local-guide.sql", "utf8"));
    db.exec(readFileSync("scripts/account-language.sql", "utf8"));
    db.exec(readFileSync("scripts/auth-attempts.sql", "utf8"));
    env.CWS_AUTH_DB = {
      prepare(query: string) {
        const statement = db.prepare(query);
        return {
          bind(...args: (string | number)[]) {
            return {
              async run() { return { meta: { changes: Number(statement.run(...args).changes) } }; },
              async first() { return statement.get(...args) ?? null; },
            };
          },
        };
      },
      async batch(items: {run: () => Promise<unknown>}[]) {
        // D1 executes a batch in order and rolls back all writes on failure.
        db.exec("BEGIN");
        try {
          const results = [];
          for (const item of items) results.push(await item.run());
          db.exec("COMMIT");
          return results;
        } catch (error) {
          db.exec("ROLLBACK");
          throw error;
        }
      },
    };
  });
  afterEach(() => { db.close(); store.clear(); });

  it("requires an explicit supported language on registration only", async () => {
    const credentials = { name: "Rosa", email: user.email, password: crypto.randomUUID() };
    for (const choice of [undefined, "", "fr", ["nl"], null]) {
      expect((await register(post("register", { ...credentials, language: choice }))).status).toBe(400);
    }
    expect(db.prepare("SELECT COUNT(*) AS n FROM users").get()?.n).toBe(0);
    const response = await register(post("register", { ...credentials, language: "de" }));
    expect((await response.json()).user.language).toBe("de");
    const owner = (await (await status()).json()).user.id;
    await logout(post("logout", {}));
    const edit = { owner, language: "en" };
    expect((await language(post("language", edit))).status).toBe(401);
    const signedIn = await login(post("login", { ...credentials, language: "nl" }));
    expect((await signedIn.json()).user.language).toBe("de");
    expect((await language(post("language", edit, "https://other.invalid"))).status).toBe(403);
    expect((await language(post("language", { ...edit, owner: "other" }))).status).toBe(403);
    expect((await language(post("language", { ...edit, language: "EN" }))).status).toBe(400);
    expect((await language(post("language", { ...edit, hasPaid: true }))).status).toBe(400);
    expect((await (await status()).json()).user.language).toBe("de");
    const changed = await language(post("language", edit));
    expect(changed.headers.get("cache-control")).toBe("private, no-store");
    expect(await changed.json()).toEqual(edit);
    await logout(post("logout", {}));
    expect((await (await login(post("login", credentials))).json()).user.language).toBe("en");
    expect((await (await status()).json()).user).toMatchObject({ language: "en", hasPaid: false });
  });

  it("allows older accounts to choose a language later and tolerates missing preference storage at login", async () => {
    const credentials = { name: "Rosa", email: user.email, password: crypto.randomUUID() };
    const made = await register(post("register", { ...credentials, language: "nl" }));
    const owner = (await made.json()).user.id;
    db.exec("DELETE FROM account_language");
    expect((await (await status()).json()).user.language).toBeNull();
    const edit = { owner, language: "de" };
    expect((await language(post("language", edit))).status).toBe(200);
    expect((await (await status()).json()).user.language).toBe("de");
    await logout(post("logout", {}));
    db.exec("DROP TABLE account_language");
    expect((await (await login(post("login", credentials))).json()).user).toMatchObject({ id: owner, language: null });
    expect((await language(post("language", edit))).status).toBe(503);
    expect((await (await status()).json()).user).toMatchObject({ id: owner, language: null });
  });

  it("can retry registration after a session write fails without stranding a new account", async () => {
    const first = { name: "Rosa", email: user.email, language: "de", password: crypto.randomUUID() };
    expect((await register(post("register", first))).status).toBe(201);
    const existing = (await (await status()).json()).user;
    const second = { ...first, email: "next@example.test", language: "en" };
    db.exec("CREATE TRIGGER pause_session BEFORE INSERT ON sessions BEGIN SELECT RAISE(ABORT, 'busy'); END");
    const failed = await register(post("register", second));
    expect(failed.status).toBe(503);
    expect(await failed.json()).toEqual({ error: "service_unavailable" });
    expect((await (await status()).json()).user).toEqual(existing);
    expect(db.prepare("SELECT COUNT(*) AS n FROM users").get()?.n).toBe(1);
    expect(db.prepare("SELECT COUNT(*) AS n FROM account_language").get()?.n).toBe(1);
    db.exec("DROP TRIGGER pause_session");
    expect((await register(post("register", second))).status).toBe(201);
    expect((await (await status()).json()).user).toMatchObject({ email: second.email, language: "en" });
    expect(db.prepare("SELECT COUNT(*) AS n FROM sessions").get()?.n).toBe(1);
  });

  it("retires the previously documented demo identity, including earlier paid sessions", async () => {
    const password = crypto.randomUUID();
    const email = "test@citywalkstories.com";
    expect((await register(post("register", { ...user, password }))).status).toBe(201);
    db.prepare("UPDATE users SET email = ?, has_paid = 1").run(email);
    await expectDenied(401);
    expect((await login(post("login", { email, password }))).status).toBe(401);
    db.exec("DELETE FROM sessions; DELETE FROM users");
    expect((await register(post("register", { ...user, email: email.toUpperCase(), password }))).status).toBe(409);
  });

  const place = { params: Promise.resolve({ id: "L001" }) };
  const file = { params: Promise.resolve({ id: "L001", name: "audio-en.mp3" }) };
  const storyUrl = "https://local.test/api/premium/stories/L001?locale=nl";
  const transcriptUrl = "https://local.test/api/premium/stories/L001?locale=en&kind=transcript";
  const mediaUrl = "https://local.test/api/premium/media/L001/audio-en.mp3";
  async function expectMedia(session: "valid" | 401 | 503, paid = true) {
    const cookie = "other=1; cws_session=" + (store.get("cws_session")?.value ?? "");
    const edge = (url: string, headers: HeadersInit = {}) =>
      serveFilm(new Request(url, { headers: { cookie, ...headers } }), env as CloudflareEnv);
    const released = process.env.NEXT_PUBLIC_LEIDEN_FILMS === "1";
    const paidStatus = session !== "valid" ? session : !released ? 404 : paid ? 206 : 403;
    expect((await edge(mediaUrl.replace("L001", "L023"), { Range: "bytes=0-63" })).status).toBe(paidStatus);
    expect((await edge(mediaUrl, { Range: "bytes=0-63" })).status)
      .toBe(paidStatus);
    expect((await edge(mediaUrl, { cookie: cookie + "; cws_session=bad" })).status).toBe(401);
    expect((await edge(mediaUrl.replace("audio-en.mp3", "voice-en.mp3"))).status)
      .toBe(session === "valid" ? 404 : session);
    const responses = await Promise.all([
      mediaHead(new Request(mediaUrl, { method: "HEAD" }), file),
      media(new Request(mediaUrl, { headers: { Range: "bytes=0-63" } }), file),
      ...["video.mp4", "audio-en.mp3", "poster.webp", "nl.vtt"].map((name) =>
        media(new Request("https://local.test/api/premium/media/WELCOME/" + name, {
          headers: { Range: "bytes=0-63" },
        }), { params: Promise.resolve({ id: "WELCOME", name }) })),
    ]);
    for (const [index, response] of responses.entries()) {
      const expected = session === "valid" ? (released ? (index < 2 && !paid ? 403 : index ? 206 : 200) : 404) : session;
      expect(response.status).toBe(expected);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      if (!response.ok) expect(await response.json()).toEqual({ error: expect.any(String) });
    }
  }
  async function expectDenied(expected: 401 | 403 | 503) {
    expect(await hasGuideAccess()).toBe(false);
    await expectMedia(expected === 403 ? "valid" : expected, false);
    const responses = await Promise.all([
      routes(),
      story(new Request(storyUrl), place),
      story(new Request(transcriptUrl), place),
      progress(),
      saveProgress(new Request("https://local.test/api/premium/progress", { method: "PUT" })),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(expected);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      expect(await response.json()).toEqual({ error: expect.any(String) });
    }
    expect((await (await premiumStatus()).json()).hasPaid).toBe(false);
  }

  describe("one trial stop per account", () => {
    const released = process.env.NEXT_PUBLIC_LEIDEN_FILMS === "1";
    const credentials = { name: "Sam", email: "sam@example.invalid", language: "nl", password: crypto.randomUUID() };
    const rows = () => db.prepare("SELECT * FROM trial_unlocks ORDER BY film_id").all();
    const unlock = (owner: string, id: string, origin = "https://local.test") =>
      arrive(new Request("https://local.test/api/trial", {
        method: "POST", headers: { "content-type": "application/json", origin },
        body: JSON.stringify({ owner, id }),
      }));

    async function json(response: Response, expectedStatus: number) {
      expect(response.status).toBe(expectedStatus);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
      return response.json();
    }

    async function signup(email = credentials.email) {
      const { user } = await json(await register(post("register", { ...credentials, email })), 201);
      return user.id as string;
    }

    async function expectAccess(id: string, expected: 206 | 401 | 403 | 404 | 503) {
      const cookie = "cws_session=" + (store.get("cws_session")?.value ?? "");
      for (const name of ["video.mp4", "audio-en.mp3", "poster.webp", "nl.vtt"]) {
        const url = "https://local.test/api/premium/media/" + id + "/" + name;
        const params = Promise.resolve({ id, name });
        for (const method of ["GET", "HEAD"]) {
          const request = new Request(url, { method, headers: { cookie, range: "bytes=0-63" } });
          const next = method === "HEAD" ? mediaHead : media;
          const responses = await Promise.all([serveFilm(request, env as CloudflareEnv), next(request, { params })]);
          for (const response of responses) {
            expect(response.status, method + " " + id + "/" + name).toBe(expected === 206 && method === "HEAD" ? 200 : expected);
            expect(response.headers.get("cache-control")).toBe("private, no-store");
            if (response.status === 206) expect(response.headers.get("content-range")).toBe("bytes 0-63/64");
          }
        }
      }
    }

    it("requires a live session and returns only public stop labels and coordinates when released", async () => {
      expect(await json(await trial(), 401)).toEqual({ error: "login_required" });
      expect(await json(await unlock("guest", "L023"), 401)).toEqual({ error: "login_required" });
      const owner = await signup();
      expect(await json(await unlock(owner, "L023", "https://elsewhere.test"), 403)).toEqual({ error: "forbidden" });
      for (const id of ["WELCOME", "L004", "L999"]) {
        expect(await json(await unlock(owner, id), 400)).toEqual({ error: "invalid_stop" });
      }
      if (!released) {
        expect(await json(await trial(), 503)).toEqual({ error: "unavailable" });
        expect(await json(await unlock(owner, "L023"), 400)).toEqual({ error: "invalid_stop" });
      } else {
        const body = await json(await trial(), 200);
        expect(body).toEqual({ owner, unlockedId: null, stops: expect.any(Array) });
        const ids = body.stops.map((stop: { id: string }) => stop.id);
        expect([...ids].sort()).toEqual([...selectedFilmIds].sort());
        expect(ids).not.toEqual(selectedFilmIds);
        for (const stop of body.stops) {
          expect(stop).toEqual({
            id: expect.any(String), name: expect.any(String),
            coords: { lat: expect.any(Number), lng: expect.any(Number) },
          });
        }
        expect(body.stops).toContainEqual(expect.objectContaining({ id: "L009", name: "Van der Werffpark" }));
      }
      expect(rows()).toEqual([]);
      await expectAccess("WELCOME", released ? 206 : 404);
      await expectAccess("L023", released ? 403 : 404);
    });

    it.runIf(released)("accepts arrival without GPS, survives sign-out and keeps both media handlers in sync", async () => {
      const owner = await signup();
      expect(await json(await unlock(owner, "L023"), 200)).toEqual({ unlockedId: "L023" });
      const recorded = rows();
      expect(recorded).toEqual([{ user_id: owner, film_id: "L023", unlocked_at: expect.any(Number) }]);
      expect(await json(await unlock(owner, "L023"), 200)).toEqual({ unlockedId: "L023" });
      expect(await json(await unlock(owner, "L001"), 409)).toEqual({ unlockedId: "L023" });
      expect(rows()).toEqual(recorded);
      await expectAccess("L023", 206);
      await expectAccess("L001", 403);
      await expectAccess("WELCOME", 206);
      expect((await routes()).status).toBe(403);
      expect((await story(new Request(storyUrl), place)).status).toBe(403);
      await logout(post("logout", {}));
      await json(await trial(), 401);
      await json(await unlock(owner, "L023"), 401);
      await expectAccess("L023", 401);
      await json(await login(post("login", credentials)), 200);
      expect((await json(await trial(), 200)).unlockedId).toBe("L023");
      await expectAccess("L023", 206);
    });

    it.runIf(released)("allows a single winner across simultaneous arrivals and isolates account switches", async () => {
      const owner = await signup();
      const results = await Promise.all([unlock(owner, "L001"), unlock(owner, "L023")]);
      expect(results.map(response => response.status).sort()).toEqual([200, 409]);
      const winner = results[0].status === 200 ? "L001" : "L023";
      for (const response of results) expect(await response.json()).toEqual({ unlockedId: winner });
      expect(rows()).toHaveLength(1);
      const next = await signup("ana@example.invalid");
      expect((await json(await trial(), 200)).unlockedId).toBeNull();
      expect(await json(await unlock(owner, winner), 403)).toEqual({ error: "account_changed" });
      await expectAccess(winner, 403);
      await json(await unlock(next, "L010"), 200);
      await expectAccess("L010", 206);
      expect(rows()).toHaveLength(2);
      await json(await login(post("login", credentials)), 200);
      await expectAccess(winner, 206);
      await expectAccess("L010", 403);
    });

    it.runIf(released)("keeps the original trial when a paid account watches other stops", async () => {
      const owner = await signup();
      await json(await unlock(owner, "L023"), 200);
      db.exec("UPDATE users SET has_paid = 1");
      expect((await json(await trial(), 200)).unlockedId).toBeNull();
      expect(await json(await unlock(owner, "L001"), 200)).toEqual({ unlockedId: "L001" });
      await expectAccess("L001", 206);
      await expectAccess("L010", 206);
      db.exec("UPDATE users SET has_paid = 0");
      expect((await json(await trial(), 200)).unlockedId).toBe("L023");
      await expectAccess("L001", 403);
      await expectAccess("L023", 206);
    });

    it.runIf(released)("migrates a legacy database on first access and fails closed on other storage errors", async () => {
      const owner = await signup();
      db.exec("DROP TABLE trial_unlocks");
      await expectAccess("L023", 403);
      expect(rows()).toEqual([]);
      db.exec("DROP TABLE trial_unlocks");
      expect((await json(await trial(), 200)).unlockedId).toBeNull();
      db.exec("DROP TABLE trial_unlocks");
      expect(await json(await unlock(owner, "L023"), 200)).toEqual({ unlockedId: "L023" });
      db.exec(readFileSync("scripts/local-guide.sql", "utf8"));
      expect(rows()).toHaveLength(1);
      db.exec("ALTER TABLE trial_unlocks RENAME COLUMN film_id TO missing");
      expect(await json(await trial(), 503)).toEqual({ error: "unavailable" });
      expect(await json(await unlock(owner, "L023"), 503)).toEqual({ error: "unavailable" });
      await expectAccess("L023", 503);
    });
  });

  it("limits free accounts to the introduction and first stop until the D1 grant is active", async () => {
    await expectDenied(401);
    const credentials = { ...user, password: crypto.randomUUID(), has_paid: 1 };
    const made = await register(post("register", credentials));
    expect((await made.json()).user.hasPaid).toBe(false);
    await expectDenied(403);
    await logout(post("logout", {}));
    const signedIn = await login(post("login", credentials));
    expect((await signedIn.json()).user.hasPaid).toBe(false);
    await expectDenied(403);

    db.exec("UPDATE users SET has_paid = 1");
    expect(await hasGuideAccess()).toBe(true);
    await expectMedia("valid");
    const retiredTranscript = await story(new Request(transcriptUrl), place);
    expect(retiredTranscript.status).toBe(404);
    expect(await retiredTranscript.json()).toEqual({ error: "not_found" });
    expect((await (await status()).json()).user.hasPaid).toBe(true);
    for (const response of [await routes(), await story(new Request(storyUrl), place)]) {
      expect(response.status).toBe(200);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      expect(await response.text()).toContain("members-only");
    }
    db.exec("UPDATE users SET has_paid = 0");
    await expectDenied(403);
    db.exec("UPDATE users SET has_paid = 1");
    expect(await hasGuideAccess()).toBe(true);
    await logout(post("logout", {}));
    await expectDenied(401);
  });

  it("closes every entry point when the session is invalid, expired or cannot be verified", async () => {
    await register(post("register", { ...user, password: crypto.randomUUID() }));
    db.exec("UPDATE users SET has_paid = 1");
    const session = store.get("cws_session")!;
    store.set("cws_session", { ...session, value: "invalid" });
    await expectDenied(401);
    store.set("cws_session", session);
    expect(await hasGuideAccess()).toBe(true);
    db.exec("UPDATE sessions SET expires_at = 0");
    await expectDenied(401);
    db.exec("UPDATE sessions SET expires_at = 'invalid'");
    await expectDenied(401);
    db.exec("DROP TABLE sessions");
    await expectDenied(503);
  });

  it("uses one account and one cookie across the two URL prefixes", async () => {
    expect(legacyLogin).toBe(login);
    expect(legacyStatus).toBe(status);
    const credentials = { email: user.email, name: user.name, language: "nl", password: crypto.randomUUID() };
    const made = await register(post("register", credentials));
    expect(made.status).toBe(201);
    expect(store.get("cws_session")).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
    const details = await legacyStatus();
    expect(details.headers.get("cache-control")).toContain("no-store");
    const account = (await details.json()).user;
    expect(account.hasPaid).toBe(false);
    expect(Object.keys(account).sort()).toEqual(Object.keys(user).sort());
    expect((await register(post("register", credentials))).status).toBe(409);
    expect((await logout(post("logout", {}))).status).toBe(200);
    expect(store.get("cws_session")?.maxAge).toBe(0);
    expect(await (await status()).json()).toEqual({ user: null });
    expect((await legacyLogin(post("login", credentials))).status).toBe(200);
    expect((await (await status()).json()).user.id).toBe(account.id);
    expect(db.prepare("SELECT COUNT(*) AS n FROM sessions").get()?.n).toBe(1);
  });

  it("does not expire the cookie if server-side invalidation fails", async () => {
    const made = await register(post("register", { ...user, password: crypto.randomUUID() }));
    expect(made.status).toBe(201);
    expect((await logout(post("logout", {}, "https://elsewhere.test"))).status).toBe(403);
    db.exec("DROP TABLE sessions");
    expect((await logout(post("logout", {}))).status).toBe(503);
    expect(store.get("cws_session")?.maxAge).toBeGreaterThan(0);
    const response = await status();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "service_unavailable" });
  });

  it("rejects foreign and malformed requests before reserving attempts", async () => {
    expect((await login(post("login", {}, "https://elsewhere.test"))).status).toBe(403);
    expect((await login(post("login", {}))).status).toBe(400);
    expect((await register(post("register", { ...user, password: "short" }))).status).toBe(400);
    expect(db.prepare("SELECT COUNT(*) AS n FROM auth_attempts").get()?.n).toBe(0);
  });

  it("limits both aliases together, normalizes account names and returns retry timing", async () => {
    vi.spyOn(Date, "now").mockReturnValue(300_000);
    try {
      const credentials = { email: user.email, password: crypto.randomUUID() };
      for (let i = 0; i < 10; i++) {
        expect((await login(post("login", credentials))).status).toBe(401);
      }
      const result = await legacyLogin(post("login", { ...credentials, email: user.email.toUpperCase() }));
      expect(result.status).toBe(429);
      expect(result.headers.get("Retry-After")).toBe("300");
      expect(await result.json()).toEqual({ error: "too_many_attempts", retryAfter: 300 });
      expect(await authRetryAfter(post("register", {}), "register", user.email, 300_000)).toBe(0);
      expect(await authRetryAfter(post("login", {}), "login", user.email, 600_000)).toBe(0);
      const counters = db.prepare("SELECT bucket FROM auth_attempts").all();
      expect(counters.length).toBe(2);
      expect(counters.every(row => /^[a-zA-Z0-9_-]{43}$/.test(String(row.bucket)))).toBe(true);
    } finally { vi.restoreAllMocks(); }
  });

  describe("account management", () => {
    const old = "old-password-1";
    const fresh = "new-password-2";
    async function member(email = user.email) {
      store.clear();
      const response = await register(post("register", { name: "Rosa", email, password: old, language: "nl" }));
      return (await response.json()).user.id as string;
    }
    const count = (table: string) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()?.n;

    it("replaces the password, keeps this device signed in and ends all other sessions", async () => {
      const owner = await member();
      const elsewhere = store.get("cws_session")!;
      store.clear();
      await login(post("login", { email: user.email, password: old }));
      const before = store.get("cws_session")!.value;
      const response = await password(post("password", { owner, password: old, newPassword: fresh }));
      expect(response.status).toBe(200);
      expect((await response.json()).user).toMatchObject({ id: owner, language: "nl" });
      expect(store.get("cws_session")!.value).not.toBe(before);
      expect((await (await status()).json()).user.id).toBe(owner);
      store.set("cws_session", elsewhere);
      expect((await (await status()).json()).user).toBeNull();
      expect((await login(post("login", { email: user.email, password: old }))).status).toBe(401);
      expect((await login(post("login", { email: user.email, password: fresh }))).status).toBe(200);
    });

    it("changes nothing without a live session, its owner and the current password", async () => {
      const owner = await member();
      const good = { owner, password: old, newPassword: fresh };
      for (const [path, call] of [["password", password], ["delete", remove]] as const) {
        expect((await call(post(path, good, "https://other.invalid"))).status).toBe(403);
        expect((await call(post(path, { ...good, owner: "other" }))).status).toBe(403);
        expect((await call(post(path, null))).status).toBe(403);
        expect((await call(post(path, { ...good, password: "" }))).status).toBe(400);
        const wrong = await call(post(path, { ...good, password: "wrong" }));
        expect(wrong.status).toBe(403);
        expect(await wrong.json()).toEqual({ error: "invalid_credentials" });
      }
      expect((await password(post("password", { ...good, newPassword: "short" }))).status).toBe(400);
      expect((await (await status()).json()).user.id).toBe(owner);
      store.clear();
      expect((await remove(post("delete", good))).status).toBe(401);
      expect(count("users")).toBe(1);
      expect((await login(post("login", { email: user.email, password: old }))).status).toBe(200);
    });

    it("shares the sign-in limit so an open session cannot be used to guess passwords", async () => {
      const owner = await member();
      const results = [];
      for (let i = 0; i < 11; i++) results.push((await remove(post("delete", { owner, password: "wrong" }))).status);
      expect(results).toEqual([...Array(10).fill(403), 429]);
      expect((await remove(post("delete", { owner, password: old }))).status).toBe(429);
      expect(count("users")).toBe(1);
    });

    it.each([true, false])("erases one account without relying on cascades (optional tables: %s)", async (optional) => {
      db.exec("PRAGMA foreign_keys = OFF");
      if (optional) for (const file of ["guide-progress", "walk-preferences", "contact"]) {
        db.exec(readFileSync(`scripts/${file}.sql`, "utf8"));
      }
      const others = await member("other@example.test");
      const owner = await member();
      for (const id of [others, owner]) {
        db.prepare("INSERT INTO trial_unlocks VALUES (?, 'L001', 1)").run(id);
        if (!optional) continue;
        db.prepare("INSERT INTO guide_progress VALUES (?, 1, '[]', 1)").run(id);
        db.prepare("INSERT INTO walk_preferences VALUES (?, 'L001', 'liked')").run(id);
        db.prepare("INSERT INTO contact_messages VALUES (?, 'a@example.test', 'nl', 'Bericht', 1)").run("guide-interest:" + id);
      }
      const response = await remove(post("delete", { owner, password: old }));
      expect(response.status).toBe(200);
      expect(store.get("cws_session")).toMatchObject({ value: "", maxAge: 0 });
      for (const table of ["users", "sessions", "trial_unlocks", "account_language",
        ...(optional ? ["guide_progress", "walk_preferences", "contact_messages"] : [])]) {
        expect(count(table), table).toBe(1);
      }
      expect(db.prepare("SELECT id FROM users").get()?.id).toBe(others);
      expect((await login(post("login", { email: user.email, password: old }))).status).toBe(401);
      expect(await member()).not.toBe(owner);
    });

    it("keeps the account and session if deletion fails halfway", async () => {
      const owner = await member();
      db.exec("CREATE TRIGGER stop BEFORE DELETE ON users BEGIN SELECT RAISE(ABORT, 'stop'); END");
      expect((await remove(post("delete", { owner, password: old }))).status).toBe(503);
      expect((await (await status()).json()).user.id).toBe(owner);
    });
  });

  it("bounds new registration counters even for different email addresses", async () => {
    for (let i = 0; i < 20; i++) {
      expect(await authRetryAfter(post("register", {}), "register", i + "@example.test", 590_001)).toBe(0);
    }
    expect(await authRetryAfter(post("register", {}), "register", "more@example.test", 590_001)).toBe(10);
    expect(db.prepare("SELECT COUNT(*) AS n FROM auth_attempts").get()?.n).toBe(21);
  });
});

describe("mobile session transitions", () => {
  it("returns to the requested internal guide page or the dashboard", () => {
    expect(loginDestination("/nl/plan?start=L023")).toBe("/plan?start=L023");
    expect(loginDestination("/en/films?film=L023")).toBe("/films?film=L023");
    expect(loginDestination("/films")).toBe("/films");
    expect(loginDestination("/films?film=L023&next=/other")).toBe("/dashboard");
    expect(loginDestination("/routes/centrum-route")).toBe("/routes/centrum-route");
    expect(loginDestination("/map")).toBe("/map");
    for (const next of [null, "//elsewhere.test", "https://elsewhere.test", "/login", "/api/premium/routes",
      "/plan?start=L023&other=1", "/plan?start=bad", "/routes/../login", "/nl//elsewhere.test"]) {
      expect(loginDestination(next)).toBe("/dashboard");
    }
  });

  it("refreshes the server page on paid login, revocation, restoration and confirmed logout", async () => {
    const refresh = vi.fn();
    const api = createSessionClient(() => {}, refresh);
    const ok = (paid: boolean) => Response.json({ user: { ...user, hasPaid: paid } });
    const network = vi.fn()
      .mockResolvedValueOnce(Response.json({ user: null }))
      .mockResolvedValueOnce(ok(true))
      .mockResolvedValueOnce(ok(true))
      .mockResolvedValueOnce(ok(false))
      .mockResolvedValueOnce(ok(true))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal("fetch", network);
    await api.refreshSession();
    expect(refresh).not.toHaveBeenCalled();
    await api.login(user.email, crypto.randomUUID());
    await api.refreshSession();
    expect(refresh).toHaveBeenCalledTimes(1);
    await api.refreshSession();
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(setRouteAccount).toHaveBeenLastCalledWith(null);
    await api.refreshSession();
    await api.logout();
    expect(refresh).toHaveBeenCalledTimes(4);
    expect(setRouteAccount).toHaveBeenLastCalledWith(null);
  });
  function client() {
    const state: Record<string, unknown> = {};
    const api = createSessionClient(patch => Object.assign(state, patch));
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    return { state, api, network };
  }

  afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

  it("immediately applies the latest language and serializes rapid changes across focus events", async () => {
    const { state, api, network } = client();
    const pending = Promise.withResolvers<Response>();
    network.mockResolvedValueOnce(Response.json({ user })).mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(Response.json({ user }))
      .mockResolvedValueOnce(Response.json({ owner: user.id, language: "en" }));
    await api.refreshSession();
    const first = api.saveLanguage(user.id, "de");
    await Promise.resolve();
    const second = api.saveLanguage(user.id, "en");
    expect(state.user).toMatchObject({ language: "en" });
    expect(state.savedLanguage).toBe("nl");
    expect(network).toHaveBeenCalledTimes(2);
    await api.refreshSession();
    expect(state.user).toMatchObject({ language: "en" });
    pending.resolve(Response.json({ owner: user.id, language: "de" }));
    expect(await first).toBe(true);
    expect(await second).toBe(true);
    expect(state.user).toMatchObject({ language: "en" });
    expect(state.savedLanguage).toBe("en");
    expect(JSON.parse(network.mock.calls[3][1].body)).toEqual({ owner: user.id, language: "en" });
  });

  it("keeps an offline choice on this page without leaking it to the next user", async () => {
    const { state, api, network } = client();
    network.mockResolvedValueOnce(Response.json({ user })).mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(Response.json({ user }))
      .mockResolvedValueOnce(Response.json({ user: { ...user, id: "another" } }));
    await api.refreshSession();
    expect(await api.saveLanguage(user.id, "de")).toBe(false);
    await api.refreshSession();
    expect(state.user).toMatchObject({ language: "de" });
    expect(state.savedLanguage).toBe("nl");
    await api.refreshSession();
    expect(state.user).toMatchObject({ id: "another", language: "nl" });
    expect(await api.saveLanguage(user.id, "en")).toBe(false);
    expect(network).toHaveBeenCalledTimes(4);
  });

  it("retains a confirmed language when a status lookup fails only for the preference", async () => {
    const { state, api, network } = client();
    const unavailable = { ...user, language: null };
    network.mockResolvedValueOnce(Response.json({ user }))
      .mockResolvedValueOnce(Response.json({ owner: user.id, language: "en" }))
      .mockResolvedValueOnce(Response.json({ user: unavailable }))
      .mockResolvedValueOnce(Response.json({ user: { ...unavailable, id: "another" } }));
    await api.refreshSession();
    expect(await api.saveLanguage(user.id, "en")).toBe(true);
    await api.refreshSession();
    expect(state).toMatchObject({ user: { language: "en" }, savedLanguage: "en" });
    await api.refreshSession();
    expect(state).toMatchObject({ user: { id: "another", language: null }, savedLanguage: null });
  });

  it("ignores an older anonymous status arriving after login", async () => {
    const { state, api, network } = client();
    const earlier = Promise.withResolvers<Response>();
    network.mockReturnValueOnce(earlier.promise).mockResolvedValueOnce(Response.json({ user }));
    const refresh = api.refreshSession();
    await api.login(user.email, crypto.randomUUID());
    earlier.resolve(Response.json({ user: null }));
    await refresh;
    expect(state.user).toEqual(user);
    expect(setRouteAccount).toHaveBeenLastCalledWith({ owner: user.id, sync: true });
  });

  it("keeps the active account on network errors, server errors and invalid JSON", async () => {
    const { state, api, network } = client();
    network.mockResolvedValueOnce(Response.json({ user }))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(Response.json({ user: null }, { status: 503 }))
      .mockResolvedValueOnce(new Response("<html>"))
      .mockResolvedValueOnce(Response.json({}))
      .mockResolvedValueOnce(Response.json({ user: null }));
    await api.refreshSession();
    for (let i = 0; i < 4; i++) {
      await api.refreshSession();
      expect(state).toMatchObject({ user, sessionError: true, isLoading: false });
    }
    expect(setRouteAccount).toHaveBeenCalledTimes(1);
    await api.refreshSession();
    expect(state).toMatchObject({ user: null, sessionError: false });
  });

  it("does not clear the account until logout is explicitly confirmed", async () => {
    const { state, api, network } = client();
    network.mockResolvedValueOnce(Response.json({ user }))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(Response.json({ error: "service_unavailable" }, { status: 503 }))
      .mockResolvedValueOnce(Response.json({}))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    await api.refreshSession();
    for (let i = 0; i < 3; i++) {
      expect((await api.logout()).error).toBeTruthy();
      expect(state).toMatchObject({ user, logoutFailed: true, isLoggingOut: false });
    }
    expect(setRouteAccount).toHaveBeenCalledTimes(1);
    await api.logout();
    expect(state).toMatchObject({ user: null, logoutFailed: false });
  });

  it("forgets only a deleted account on this device, and only once confirmed", async () => {
    const { state, api, network } = client();
    const saved = { ["ylcg_saved_routes:" + user.id]: "x", ["cws:favourites:v2:" + user.id]: "L001", "cws:favourites:v2:other": "L002" };
    const disk: Record<string, unknown> = Object.defineProperty({ ...saved }, "removeItem", { value: (key: string) => { delete disk[key]; } });
    vi.stubGlobal("localStorage", disk);
    vi.stubGlobal("sessionStorage", {});
    network.mockResolvedValueOnce(Response.json({ user }))
      .mockResolvedValueOnce(Response.json({ error: "invalid_credentials" }, { status: 403 }))
      .mockResolvedValueOnce(Response.json({ ok: true }))
      .mockResolvedValueOnce(Response.json({ user: null }))
      .mockResolvedValueOnce(Response.json({ user }));
    await api.refreshSession();
    expect((await api.deleteAccount(user.id, "wrong")).error).toBe("invalid_credentials");
    expect(state).toMatchObject({ user, logoutFailed: false });
    expect(disk).toEqual(saved);
    expect(await api.deleteAccount(user.id, "right")).toEqual({});
    expect(state).toMatchObject({ user: null, accountDeleted: true });
    expect(disk).toEqual({ "cws:favourites:v2:other": "L002" });
    await api.refreshSession();
    expect(state.accountDeleted).toBe(true);
    await api.login(user.email, "password");
    expect(state).toMatchObject({ user, accountDeleted: false });
  });

  it("keeps a failed sign-out tied to that account when another tab changes users", async () => {
    const { state, api, network } = client();
    const other = { ...user, id: "another", language: "de", hasPaid: false };
    network.mockResolvedValueOnce(Response.json({ user }))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(Response.json({ user }))
      .mockResolvedValueOnce(Response.json({ user: other }));
    await api.refreshSession();
    await api.logout();
    await api.refreshSession();
    expect(state).toMatchObject({ user, logoutFailed: true });
    await api.refreshSession();
    expect(state).toMatchObject({ user: other, savedLanguage: "de", logoutFailed: false });
  });

  it("ignores focus refreshes and repeated submissions while a registration is pending", async () => {
    const { state, api, network } = client();
    const pending = Promise.withResolvers<Response>();
    network.mockReturnValueOnce(pending.promise);
    const first = api.register(user.name, user.email, crypto.randomUUID(), "nl");
    await api.refreshSession();
    expect((await api.register(user.name, user.email, crypto.randomUUID(), "nl")).error).toBe("busy");
    expect(network).toHaveBeenCalledTimes(1);
    pending.resolve(Response.json({ user }, { status: 201 }));
    await first;
    expect(state.user).toEqual(user);
  });

  it("reconciles another tab's session change after the current write finishes", async () => {
    const { state, api, network } = client();
    const pending = Promise.withResolvers<Response>();
    let remoteChange = () => {};
    const broadcast = vi.fn();
    const close = vi.fn();
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("BroadcastChannel", class {
      set onmessage(handler: () => void) { remoteChange = handler; }
      postMessage = broadcast;
      close = close;
    });
    network.mockResolvedValueOnce(Response.json({ user: null }))
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(Response.json({ user: null }));
    const disconnect = api.connect();
    try {
      await vi.waitFor(() => expect(state.user).toBeNull());
      const signedIn = api.login(user.email, crypto.randomUUID());
      remoteChange();
      expect(network).toHaveBeenCalledTimes(2);
      pending.resolve(Response.json({ user }));
      await signedIn;
      await vi.waitFor(() => expect(state.user).toBeNull());
      expect(network).toHaveBeenCalledTimes(3);
      expect(broadcast).toHaveBeenCalledWith("refresh");
    } finally { disconnect(); }
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("rechecks the account when a phone returns from Maps without a focus event", async () => {
    const { state, api, network } = client();
    const page = Object.assign(new EventTarget(), { visibilityState: "hidden" });
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("document", page);
    vi.stubGlobal("BroadcastChannel", undefined);
    network.mockResolvedValueOnce(Response.json({ user }))
      .mockResolvedValueOnce(Response.json({ user: null }))
      .mockResolvedValueOnce(Response.json({ user: null }));
    const disconnect = api.connect();
    try {
      await vi.waitFor(() => expect(state.user).toEqual(user));
      page.dispatchEvent(new Event("visibilitychange"));
      expect(network).toHaveBeenCalledTimes(1);
      page.visibilityState = "visible";
      page.dispatchEvent(new Event("visibilitychange"));
      await vi.waitFor(() => expect(state.user).toBeNull());
      expect(network).toHaveBeenCalledTimes(2);
      page.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(new Event("focus"));
      await vi.waitFor(() => expect(network).toHaveBeenCalledTimes(3));
    } finally { disconnect(); }
    page.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("focus"));
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(network).toHaveBeenCalledTimes(3);
  });
});
