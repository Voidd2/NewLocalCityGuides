import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  env: {} as Record<string, unknown>,
  cookies: new Map<string, string>(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: async () => ({ env: state.env }) }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => state.cookies.has(name) ? { name, value: state.cookies.get(name) } : undefined,
    set: ({ name, value }: { name: string; value: string }) => { state.cookies.set(name, value); },
  }),
}));

import { POST as login } from "../src/app/api/auth/login/route";
import { POST as logout } from "../src/app/api/auth/logout/route";
import { POST as register } from "../src/app/api/auth/register/route";
import { GET as status } from "../src/app/api/auth/status/route";

type SqlValue = string | number;
let sqlite: DatabaseSync;

/** The part of the D1 API that auth-server uses, on a real SQLite database. */
function d1(db: DatabaseSync) {
  return {
    prepare: (sql: string) => ({
      bind: (...values: SqlValue[]) => ({
        first: async () => db.prepare(sql).get(...values) ?? null,
        run: async () => db.prepare(sql).run(...values),
      }),
    }),
  };
}

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://example.test/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const visitor = { name: "Visitor", email: "visitor@example.test", password: "correct-horse-battery" };

beforeEach(() => {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync("migrations/0001_auth.sql", "utf8"));
  state.env = { CWS_AUTH_DB: d1(sqlite) };
  state.cookies.clear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("account API", () => {
  it("registers, restores, ends and reopens a session without granting paid access", async () => {
    const created = await register(post({ ...visitor, email: " Visitor@Example.test ", hasPaid: true }));
    expect(created.status).toBe(201);
    expect((await created.json()).user).toMatchObject({ email: visitor.email, hasPaid: false });
    expect((await (await status()).json()).user.email).toBe(visitor.email);

    const oldToken = state.cookies.get("cws_session")!;
    await logout();
    state.cookies.set("cws_session", oldToken);
    expect((await (await status()).json()).user).toBeNull();

    expect((await login(post(visitor))).status).toBe(200);
    expect((await (await status()).json()).user.email).toBe(visitor.email);
  });

  it("gives the same answer for a wrong password and an unknown address", async () => {
    await register(post(visitor));
    const wrong = await login(post({ ...visitor, password: "wrong-password" }));
    const unknown = await login(post({ ...visitor, email: "nobody@example.test" }));
    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect(await wrong.json()).toEqual(await unknown.json());
  });

  it("rejects duplicates and invalid registration details", async () => {
    await register(post(visitor));
    expect((await register(post(visitor))).status).toBe(409);
    for (const change of [
      { email: "no-at-sign" }, { email: "a@b@example.test" }, { email: `${"a".repeat(250)}@example.test` },
      { name: "x" }, { name: "x".repeat(81) }, { password: "short" }, { password: "x".repeat(129) },
    ]) expect((await register(post({ ...visitor, ...change }))).status, JSON.stringify(change)).toBe(400);
  });

  it("answers malformed bodies with 400 instead of a server error", async () => {
    for (const body of ["", "{", "null", "[]", { email: 1, password: 2, name: 3 }, { ...visitor, email: { a: 1 } }, "x".repeat(5000)]) {
      expect((await login(post(body))).status).toBe(400);
      expect((await register(post(body))).status).toBe(400);
    }
  });

  it("blocks cross-site browser requests", async () => {
    await register(post(visitor));
    for (const site of ["cross-site", "same-site"]) {
      expect((await login(post(visitor, { "sec-fetch-site": site }))).status).toBe(403);
    }
    expect((await login(post(visitor, { "sec-fetch-site": "same-origin" }))).status).toBe(200);
  });

  it("limits attempts per address and action, and stays available when the limiter fails", async () => {
    await register(post(visitor));
    const limit = vi.fn(async () => ({ success: false }));
    state.env.CWS_AUTH_RATE_LIMIT = { limit };
    const headers = { "cf-connecting-ip": "192.0.2.1" };
    const limited = await login(post(visitor, headers));
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("60");
    expect(limit).toHaveBeenCalledWith({ key: "login:192.0.2.1" });
    expect((await register(post(visitor, headers))).status).toBe(429);
    expect(limit).toHaveBeenLastCalledWith({ key: "register:192.0.2.1" });

    state.env.CWS_AUTH_RATE_LIMIT = { limit: async () => { throw new Error("down"); } };
    expect((await login(post(visitor, headers))).status).toBe(200);
  });

  it("does not expose database errors", async () => {
    sqlite.exec("DROP TABLE sessions; DROP TABLE users;");
    for (const response of [await login(post(visitor)), await register(post(visitor))]) {
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ error: "service_unavailable" });
    }
  });

  it("removes a visitor's expired sessions at the next login", async () => {
    await register(post(visitor));
    sqlite.exec("UPDATE sessions SET expires_at = 1");
    expect((await (await status()).json()).user).toBeNull();
    await login(post(visitor));
    expect(sqlite.prepare("SELECT COUNT(*) AS total FROM sessions").get()).toEqual({ total: 1 });
  });
});
