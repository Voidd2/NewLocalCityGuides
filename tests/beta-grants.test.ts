import { readFileSync } from "node:fs";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { POST as register } from "../src/app/api/session/register/route";
import { POST as login } from "../src/app/api/session/login/route";
import { GET as status } from "../src/app/api/session/status/route";
import { GET as trial, POST as arrive } from "../src/app/api/trial/route";
import { POST as interest } from "../src/app/api/guide-interest/route";
import { GET as preferences } from "../src/app/api/walk/preferences/route";
import { GET as premiumStatus } from "../src/app/api/premium/status/route";
import { GET as progress } from "../src/app/api/premium/progress/route";
import { GET as routes } from "../src/app/api/premium/routes/route";
import { GET as story } from "../src/app/api/premium/stories/[id]/route";
import { GET as summary } from "../src/app/api/premium/film-summary/[id]/route";
import { GET as media } from "../src/app/api/premium/media/[id]/[name]/route";
import { serveFilm } from "../src/lib/media-worker";
import { mediaObjectKey } from "../src/lib/media-keys.mjs";
import { SESSION_COOKIE } from "../src/lib/session-lookup";
import { filmLengths } from "../src/data/film-selection";

// Only ephemeral, local bindings. Three-byte placeholders stand in for the released videos.
vi.hoisted(() => {
  vi.stubEnv("NEXT_PUBLIC_LEIDEN_FILMS", "1");
  vi.stubEnv("NEXT_PUBLIC_CWS_BETA", "1");
  vi.stubEnv("CWS_PROGRESS_SYNC", "enabled");
});
vi.mock("server-only", () => ({}));
vi.mock("@/lib/session-server", () => import("../src/lib/session-server"));
vi.mock("@/lib/auth-server", () => import("../src/lib/auth-server"));
vi.mock("@/lib/private-response", () => import("../src/lib/private-response"));
vi.mock("@/lib/media-delivery", () => import("../src/lib/media-delivery"));
vi.mock("@/lib/guide-progress", () => import("../src/lib/guide-progress"));
vi.mock("@/lib/walk-preferences", () => import("../src/lib/walk-preferences"));
vi.mock("@/data/routes", () => import("../src/data/routes"));
vi.mock("@/data/stories", () => import("../src/data/stories"));
vi.mock("@/data/locations", () => import("../src/data/locations"));
vi.mock("@/data/film-summaries", () => import("../src/data/film-summaries"));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: async () => ({ env }) }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => name === SESSION_COOKIE && token ? { value: token } : undefined,
    set: (cookie: { name: string; value: string }) => {
      if (cookie.name === SESSION_COOKIE) token = cookie.value;
    },
  }),
}));

let token = "";
let runtime: Miniflare;
let env: Required<CloudflareEnv>;
const films = Object.keys(filmLengths);

beforeAll(async () => {
  runtime = new Miniflare(convertV4MiniflareOptions({
    host: "127.0.0.1", cf: false, script: "", modules: true,
    d1Databases: ["CWS_AUTH_DB"], d1Persist: false,
    r2Buckets: ["CWS_MEDIA"], r2Persist: false,
  }));
  env = await runtime.getBindings<Required<CloudflareEnv>>();
  const db = env.CWS_AUTH_DB;
  const schema = ["local-guide", "account-language", "auth-attempts", "guide-progress", "walk-preferences"]
    .map(name => readFileSync("scripts/" + name + ".sql", "utf8"))
    .join("\n").split(";").map(sql => sql.trim()).filter(Boolean);
  await db.batch(schema.map(sql => db.prepare(sql)));
  for (const id of films) {
    for (const name of filesFor(id)) {
      await env.CWS_MEDIA.put(mediaObjectKey(id, name, true), new Uint8Array([1, 2, 3]));
      if (name === "video.mp4") {
        await env.CWS_MEDIA.put(mediaObjectKey(id, name, false), new Uint8Array([4, 5, 6]));
      }
    }
  }
}, 30_000);

afterAll(async () => {
  token = "";
  vi.unstubAllEnvs();
  await runtime?.dispose();
}, 30_000);

function post(path: string, data: unknown) {
  return new Request("https://local.test/api/" + path, {
    method: "POST", headers: { "content-type": "application/json", origin: "https://local.test" },
    body: JSON.stringify(data),
  });
}

async function visitor(name: string) {
  token = "";
  const credentials = { email: name + "@example.test", password: crypto.randomUUID() };
  const response = await register(post("session/register", { name, ...credentials, language: "en" }));
  expect(response.status).toBe(201);
  const { user } = await response.json();
  expect(user).toMatchObject({ hasPaid: false, betaAccess: true });
  return { owner: user.id as string, credentials };
}

function filesFor(id: string) {
  return id === "L023" ? ["video.mp4", "audio-en.mp3", "poster.webp", "nl.vtt", "en.vtt", "de.vtt"] : ["video.mp4"];
}

function film(id: string, name = "video.mp4") {
  return new Request("https://local.test/api/premium/media/" + id + "/" + name, {
    headers: { cookie: SESSION_COOKIE + "=" + token, range: "bytes=0-1" },
  });
}

function nextFilm(id: string, name = "video.mp4") {
  return media(film(id, name), { params: Promise.resolve({ id, name }) });
}

async function checkGuide() {
  expect((await routes()).status).toBe(200);
  expect((await progress()).status).toBe(200);
  const params = Promise.resolve({ id: "L001" });
  expect((await story(new Request("https://local.test/?locale=en"), { params })).status).toBe(200);
  expect((await summary(new Request("https://local.test/?locale=nl"), { params })).status).toBe(200);
  expect(films).toHaveLength(20);
  for (const id of films) {
    for (const name of filesFor(id)) {
      for (const response of [await nextFilm(id, name), await serveFilm(film(id, name), env, true)]) {
        expect(response.status, id + "/" + name).toBe(206);
        expect(response.headers.get("cache-control")).toBe("private, no-store");
        expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([1, 2]);
      }
    }
  }
}

async function checkRestricted() {
  const info = await premiumStatus();
  expect(info.headers.get("X-CWS-Beta")).toBe("1");
  expect(await info.json()).toEqual({ hasPaid: false });
  expect(await (await status()).json()).toEqual({ user: null });
  expect((await routes()).status).toBe(401);
  expect((await progress()).status).toBe(401);
  expect((await trial()).status).toBe(401);
  for (const id of ["WELCOME", "L001"]) {
    expect((await nextFilm(id)).status).toBe(401);
    expect((await serveFilm(film(id), env, true)).status).toBe(401);
  }
}

it("keeps all private endpoints closed to guests and expired sessions, even during beta", async () => {
  token = "";
  await checkRestricted();
  const { owner } = await visitor("Expired");
  await env.CWS_AUTH_DB.prepare("UPDATE sessions SET expires_at=1 WHERE user_id=?").bind(owner).run();
  await checkRestricted();
});

it("opens the whole guide to a new member without consuming their trial or marking a sale", async () => {
  const { owner } = await visitor("New");
  expect(await (await premiumStatus()).json()).toMatchObject({ hasPaid: false, betaAccess: true });
  await checkGuide();
  expect((await interest(post("guide-interest", { owner, notify: true, locale: "en" }))).status).toBe(403);
  expect((await arrive(post("trial", { owner, id: "L023" }))).status).toBe(200);
  expect(await (await trial()).json()).toMatchObject({ owner, unlockedId: null });

  expect((await serveFilm(film("L999"), env, true)).status).toBe(404);
  const db = env.CWS_AUTH_DB;
  expect(await db.prepare("SELECT has_paid FROM users WHERE id=?").bind(owner).first()).toEqual({ has_paid: 0 });
  expect(await db.prepare("SELECT * FROM trial_unlocks WHERE user_id=?").bind(owner).first()).toBeNull();
}, 20_000);

it("keeps an existing trial and visits intact and restores the original rights when beta ends", async () => {
  const { owner, credentials } = await visitor("Returning");
  const db = env.CWS_AUTH_DB;
  await db.prepare("INSERT INTO trial_unlocks VALUES (?, 'L001', 1)").bind(owner).run();
  await db.prepare("INSERT INTO guide_progress VALUES (?, 1, ?, 1)")
    .bind(owner, JSON.stringify([{ arrivedLocationIds: ["L023"] }])).run();
  token = "";
  const signedIn = await login(post("session/login", credentials));
  expect((await signedIn.json()).user).toMatchObject({ id: owner, hasPaid: false, betaAccess: true });
  const prefs = await preferences(new Request("https://local.test/api/walk/preferences"));
  expect(await prefs.json()).toEqual({ owner, preferences: { L023: "seen" } });
  await checkGuide();
  expect((await arrive(post("trial", { owner, id: "L023" }))).status).toBe(200);
  expect(await db.prepare("SELECT * FROM trial_unlocks WHERE user_id=?").bind(owner).first())
    .toEqual({ user_id: owner, film_id: "L001", unlocked_at: 1 });
  // Simulate the separately bundled Worker reverting to a non-beta build.
  expect((await serveFilm(film("L023"), env, false)).status).toBe(403);
  const original = await serveFilm(film("L001"), env, false);
  expect(original.status).toBe(206);
  expect([...new Uint8Array(await original.arrayBuffer())]).toEqual([4, 5]);
  vi.stubEnv("NEXT_PUBLIC_CWS_BETA", "0");
  vi.resetModules();
  const closed = await import("../src/lib/session-server");
  expect((await closed.requireGuideAccess())?.status).toBe(403);
  const user = await closed.currentUser();
  expect(await closed.publicUser(user!)).not.toHaveProperty("betaAccess");
  const inactive = await import("../src/app/api/premium/status/route");
  expect((await inactive.GET()).headers.get("X-CWS-Beta")).toBe("0");
  const normal = await import("../src/app/api/premium/media/[id]/[name]/route");
  const delivered = await normal.GET(film("L001"), { params: Promise.resolve({ id: "L001", name: "video.mp4" }) });
  expect([...new Uint8Array(await delivered.arrayBuffer())]).toEqual([4, 5]);
}, 20_000);

it("retains a paid member's existing access without a temporary grant", async () => {
  const { owner } = await visitor("Paid");
  await env.CWS_AUTH_DB.prepare("UPDATE users SET has_paid=1 WHERE id=?").bind(owner).run();
  const user = (await (await status()).json()).user;
  expect(user.hasPaid).toBe(true);
  expect(user).not.toHaveProperty("betaAccess");
  expect(await (await premiumStatus()).json()).toEqual({ hasPaid: true, subject: user.email });
  for (const enabled of [false, true]) {
    const response = await serveFilm(film("L023"), env, enabled);
    expect(response.status).toBe(206);
    expect([...new Uint8Array(await response.arrayBuffer())]).toEqual(enabled ? [1, 2] : [4, 5]);
  }
});

it("never falls back to an unmarked recording when the beta copy is missing", async () => {
  await visitor("Missing");
  const key = "leiden-v5-WELCOME-video.mp4";
  await env.CWS_MEDIA.delete(key);
  try {
    for (const response of [await nextFilm("WELCOME"), await serveFilm(film("WELCOME"), env, true)]) {
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "media_unavailable" });
    }
    const original = await serveFilm(film("WELCOME"), env, false);
    expect([...new Uint8Array(await original.arrayBuffer())]).toEqual([4, 5]);
  } finally {
    await env.CWS_MEDIA.put(key, new Uint8Array([1, 2, 3]));
  }
});
