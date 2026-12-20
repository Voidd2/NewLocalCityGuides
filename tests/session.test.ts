import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSessionClient } from "../src/lib/auth-context";
import { setRouteAccount } from "../src/lib/saved-routes";
import { authRetryAfter } from "../src/lib/auth-server";
import { POST as login } from "../src/app/api/session/login/route";
import { POST as register } from "../src/app/api/session/register/route";
import { POST as logout } from "../src/app/api/session/logout/route";
import { GET as status } from "../src/app/api/session/status/route";
import { POST as legacyLogin } from "../src/app/api/auth/login/route";
import { GET as legacyStatus } from "../src/app/api/auth/status/route";

vi.mock("../src/lib/saved-routes", () => ({ setRouteAccount: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/session-server", () => import("../src/lib/session-server"));
vi.mock("@/lib/auth-server", () => import("../src/lib/auth-server"));
vi.mock("@/lib/private-response", () => import("../src/lib/private-response"));

const env = vi.hoisted(() => ({ CWS_AUTH_DB: {} }));
const store = vi.hoisted(() => new Map<string, {value: string; maxAge: number}>());
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: async () => ({ env }) }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => store.get(name),
    set: (cookie: {name: string; value: string; maxAge: number}) => store.set(cookie.name, cookie),
  }),
}));

const user = {
  id: "local", name: "Visitor", email: "local@example.test", hasPaid: true, city: "leiden", progressEnabled: true,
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
      batch(items: {run: () => Promise<unknown>}[]) { return Promise.all(items.map(item => item.run())); },
    };
  });
  afterEach(() => { db.close(); store.clear(); });

  it("uses one account and one cookie across the two URL prefixes", async () => {
    expect(legacyLogin).toBe(login);
    expect(legacyStatus).toBe(status);
    const credentials = { email: user.email, name: user.name, password: crypto.randomUUID() };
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

  it("bounds new registration counters even for different email addresses", async () => {
    for (let i = 0; i < 20; i++) {
      expect(await authRetryAfter(post("register", {}), "register", i + "@example.test", 590_001)).toBe(0);
    }
    expect(await authRetryAfter(post("register", {}), "register", "more@example.test", 590_001)).toBe(10);
    expect(db.prepare("SELECT COUNT(*) AS n FROM auth_attempts").get()?.n).toBe(21);
  });
});

describe("mobile session transitions", () => {
  function client() {
    const state: Record<string, unknown> = {};
    const api = createSessionClient(patch => Object.assign(state, patch));
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    return { state, api, network };
  }

  afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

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

  it("ignores focus refreshes and repeated submissions while a registration is pending", async () => {
    const { state, api, network } = client();
    const pending = Promise.withResolvers<Response>();
    network.mockReturnValueOnce(pending.promise);
    const first = api.register(user.name, user.email, crypto.randomUUID());
    await api.refreshSession();
    expect((await api.register(user.name, user.email, crypto.randomUUID())).error).toBe("busy");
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
});
