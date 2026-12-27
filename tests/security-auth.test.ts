import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getUserFromSession } from "../src/lib/auth-server";
import { readPrivateJson } from "../src/lib/private-response";
import { authenticate } from "../src/lib/session-server";

const state = vi.hoisted(() => ({ token: "", database: {} }));
vi.mock("server-only", () => ({}));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: { CWS_AUTH_DB: state.database } }),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => ({ value: state.token }),
    set: ({ value }: { value: string }) => { state.token = value; },
  }),
}));

function request(body: BodyInit, headers: Record<string, string> = {}) {
  const init = {
    method: "POST", duplex: "half", body,
    headers: { "content-type": "application/json; charset=utf-8", origin: "https://local.test", ...headers },
  };
  return new Request("https://local.test/api/session/login", init);
}

describe("private JSON requests", () => {
  it("accepts exactly 8192 UTF-8 bytes, including characters split across chunks", async () => {
    const text = "é".repeat(4095);
    const bytes = new TextEncoder().encode(JSON.stringify(text));
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.slice(0, 2));
        controller.enqueue(bytes.slice(2));
        controller.close();
      },
    });
    expect(await readPrivateJson(request(stream))).toBe(text);
  });

  it.each([undefined, "100"])("stops an oversized stream even when Content-Length is %s", async (length) => {
    const cancel = vi.fn();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('"' + "é".repeat(4095)));
        controller.enqueue(new TextEncoder().encode('a"'));
      },
      cancel,
    });
    const response = await authenticate(request(stream, length ? { "content-length": length } : {}), "login");
    expect(response.status).toBe(413);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(cancel).toHaveBeenCalledOnce();
  });

  it("rejects foreign, oversized, malformed and non-JSON input before authentication", async () => {
    for (const [req, status] of [
      [request("{}", { origin: "https://other.test" }), 403],
      [request("{}", { "sec-fetch-site": "cross-site" }), 403],
      [request("{}", { "content-type": "text/plain" }), 415],
      [request("{}", { "content-length": "8193" }), 413],
      [request("{"), 400],
      [request(new Uint8Array([34, 255, 34])), 400],
    ] as const) {
      expect(await readPrivateJson(req)).toMatchObject({ status });
    }
  });
});

describe("session replacement on a shared browser", () => {
  let db: DatabaseSync;
  beforeEach(() => {
    state.token = "";
    db = new DatabaseSync(":memory:");
    db.exec(readFileSync("scripts/local-guide.sql", "utf8"));
    db.exec(readFileSync("scripts/account-language.sql", "utf8"));
    db.exec(readFileSync("scripts/auth-attempts.sql", "utf8"));
    state.database = {
      prepare(query: string) {
        const statement = db.prepare(query);
        return {
          bind: (...args: (string | number)[]) => ({
            run: () => ({ meta: { changes: Number(statement.run(...args).changes) } }),
            first: () => statement.get(...args) ?? null,
          }),
        };
      },
      batch(statements: { run: () => unknown }[]) {
        db.exec("BEGIN");
        try {
          const results = statements.map(item => item.run());
          db.exec("COMMIT");
          return results;
        } catch (error) {
          db.exec("ROLLBACK");
          throw error;
        }
      },
    };
  });
  afterEach(() => { db.close(); });

  const first = { name: "Sam", email: "sam@example.invalid", language: "en", password: crypto.randomUUID() };
  const second = { name: "Ana", email: "ana@example.invalid", language: "de", password: crypto.randomUUID() };
  const signIn = (data: typeof first, mode: "login" | "register") => authenticate(request(JSON.stringify(data)), mode);

  it("rolls back a registration if the required preference cannot be saved", async () => {
    db.exec("CREATE TRIGGER blocked BEFORE INSERT ON account_language BEGIN SELECT RAISE(ABORT, 'busy'); END");
    expect((await signIn(first, "register")).status).toBe(503);
    expect(db.prepare("SELECT COUNT(*) AS n FROM users").get()?.n).toBe(0);
    expect(state.token).toBe("");
  });

  it("revokes only the replaced session on both registration and login", async () => {
    expect((await signIn(first, "register")).status).toBe(201);
    const otherDevice = state.token;
    state.token = "";
    expect((await signIn(first, "login")).status).toBe(200);
    const firstToken = state.token;
    expect((await signIn(second, "register")).status).toBe(201);
    expect(await getUserFromSession(firstToken)).toBeNull();
    expect((await getUserFromSession(state.token))?.email).toBe(second.email);
    const secondToken = state.token;
    expect((await signIn(first, "login")).status).toBe(200);
    expect(await getUserFromSession(secondToken)).toBeNull();
    for (const token of [state.token, otherDevice]) {
      expect((await getUserFromSession(token))?.email).toBe(first.email);
    }
  });

  it("leaves the session intact on rejected credentials or a failed database transaction", async () => {
    expect((await signIn(first, "register")).status).toBe(201);
    const token = state.token;
    expect((await signIn({ ...first, password: crypto.randomUUID() }, "login")).status).toBe(401);
    expect(state.token).toBe(token);
    db.exec("CREATE TRIGGER blocked BEFORE DELETE ON sessions BEGIN SELECT RAISE(ABORT, 'busy'); END");
    expect((await signIn(first, "login")).status).toBe(503);
    expect(state.token).toBe(token);
    expect((await getUserFromSession(token))?.email).toBe(first.email);
    expect(db.prepare("SELECT COUNT(*) AS n FROM sessions").get()).toMatchObject({ n: 1 });
  });
});
