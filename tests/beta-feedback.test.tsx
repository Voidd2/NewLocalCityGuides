import { readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST, PUT, DELETE } from "../src/app/api/beta/feedback/route";
import { BetaFeedback } from "../src/components/feedback/BetaFeedback";
import { purgeBetaFeedback } from "../src/lib/beta-retention";
import { sha256 } from "../src/lib/session-lookup";

const state = vi.hoisted(() => ({
  enabled: true, sessionError: false, token: "", user: "visitor", database: {},
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/beta", () => ({ get betaEnabled() { return state.enabled; } }));
vi.mock("../src/lib/beta", () => ({ get betaEnabled() { return state.enabled; } }));
vi.mock("@/lib/session-server", () => import("../src/lib/session-server"));
vi.mock("@/lib/auth-server", () => import("../src/lib/auth-server"));
vi.mock("@/lib/private-response", () => import("../src/lib/private-response"));
vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({ user: state.user ? { id: state.user } : null, isLoggedIn: !!state.user, sessionError: state.sessionError }),
}));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: { CWS_AUTH_DB: state.database } }),
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: state.token }) }) }));

const base = "https://local.test";
const owner = "visitor";
const invite = { owner, invite: true, locale: "de" };
const review = () => ({ owner, locale: "en", context: "film", filmId: "WELCOME", score: 4, id: crypto.randomUUID() });
const request = (method: "GET" | "POST" | "PUT" | "DELETE", body?: unknown, origin = base) =>
  new Request(base + "/api/beta/feedback", {
    method, headers: { "content-type": "application/json", origin }, body: JSON.stringify(body),
  });

describe("private beta feedback", () => {
  let db: DatabaseSync;
  beforeEach(async () => {
    state.enabled = true;
    state.token = "a".repeat(43);
    db = new DatabaseSync(":memory:");
    db.exec("PRAGMA foreign_keys=ON");
    for (const sql of ["local-guide", "auth-attempts", "beta-feedback", "beta-feedback"]) {
      db.exec(readFileSync("scripts/" + sql + ".sql", "utf8"));
    }
    db.prepare("INSERT INTO users VALUES (?,?,?,?,?,?,?)")
      .run(owner, "Test", "visitor@local.invalid", "", "", 0, Date.now());
    db.prepare("INSERT INTO sessions VALUES (?,?,?,?)")
      .run(await sha256(state.token), owner, Date.now() + 60_000, Date.now());
    state.database = {
      batch: (queries: { run(): Promise<unknown> }[]) => Promise.all(queries.map(query => query.run())),
      prepare(sql: string) {
        const stmt = db.prepare(sql);
        return { all: async () => ({ results: stmt.all() }), run: async () => ({ meta: stmt.run() }), bind(...args: SQLInputValue[]) {
          return {
            run: async () => ({ meta: stmt.run(...args) }),
            first: async () => stmt.get(...args) ?? null,
          };
        } };
      },
    };
  });
  afterEach(() => { db.close(); vi.restoreAllMocks(); });

  it("uses a real D1-compatible session and keeps retries anonymous in the review table", async () => {
    const body = { ...review(), message: "  Loved the view!  " };
    for (const attempt of [1, 2]) {
      const response = await POST(request("POST", body));
      expect(response.status, "attempt " + attempt).toBe(202);
      expect(response.headers.get("cache-control")).toContain("no-store");
      expect(response.headers.get("x-robots-tag")).toContain("noindex");
      expect(await response.json()).toEqual({ ok: true, owner });
    }
    const entries = db.prepare("SELECT * FROM beta_feedback").all();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toEqual({
      id: expect.any(String), context: "film", film_id: "WELCOME", score: 4, locale: "en",
      message: "Loved the view!", received_at: expect.any(Number),
    });
    expect(entries[0].id).not.toBe(body.id);
    expect(db.prepare("SELECT * FROM beta_feedback_invites").get()).toBeUndefined();
    expect(await (await GET(request("GET"))).json()).toEqual({ owner, invitation: "off" });
    const text = { id: crypto.randomUUID(), owner, locale: "nl", context: "walk", message: "Rustige wandeling." };
    expect((await POST(request("POST", text))).status).toBe(202);
    expect((await POST(request("POST", review()))).status).toBe(202);
  });

  it("allows explicit standalone requests, preserves the first deadline and allows withdrawal", async () => {
    const now = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    expect(await (await PUT(request("PUT", invite))).json()).toEqual({ owner, invitation: "requested" });
    clock.mockReturnValue(now + 50_000);
    await PUT(request("PUT", invite));
    expect(db.prepare("SELECT * FROM beta_feedback_invites").all()).toEqual([{
      user_id: owner, locale: "de", requested_at: now, expires_at: now + 84 * 86_400_000, sent_at: null,
    }]);
    expect(db.prepare("SELECT * FROM beta_feedback").get()).toBeUndefined();
    expect(await (await DELETE(request("DELETE", { owner }))).json()).toEqual({ owner, invitation: "off" });
    expect(db.prepare("SELECT * FROM beta_feedback_invites").get()).toBeUndefined();
  });

  it("never queues a second invitation once sent, and removes linked data on account deletion", async () => {
    await PUT(request("PUT", invite));
    db.exec("UPDATE beta_feedback_invites SET sent_at=requested_at+1");
    await DELETE(request("DELETE", { owner }));
    expect(await (await PUT(request("PUT", invite))).json()).toEqual({ owner, invitation: "sent" });
    db.exec("UPDATE beta_feedback_invites SET requested_at=0, expires_at=1");
    expect(await (await GET(request("GET"))).json()).toEqual({ owner, invitation: "sent" });
    db.exec("DELETE FROM users");
    expect(db.prepare("SELECT * FROM beta_feedback_invites").get()).toBeUndefined();
  });

  it("stops showing an invitation as pending after 12 weeks", async () => {
    await PUT(request("PUT", invite));
    db.exec("UPDATE beta_feedback_invites SET requested_at=0, expires_at=1");
    expect(await (await GET(request("GET"))).json()).toEqual({ owner, invitation: "off" });
  });

  it("can run the scheduled cleanup before and during the schema rollout", async () => {
    const binding = state.database as Parameters<typeof purgeBetaFeedback>[0];
    db.exec("DROP TABLE beta_feedback_invites; DROP TABLE beta_feedback");
    await expect(purgeBetaFeedback(binding, Date.now(), false)).resolves.toBeUndefined();
    await expect(purgeBetaFeedback(binding, Date.now(), true)).resolves.toBeUndefined();
    db.exec(readFileSync("scripts/beta-feedback.sql", "utf8"));
    db.exec("DROP TABLE beta_feedback_invites");
    await expect(purgeBetaFeedback(binding, Date.now(), true)).resolves.toBeUndefined();
  });

  it("cleans expired requests, removes remaining invitations at beta end and ages out comments independently", async () => {
    const now = Date.now();
    const day = 86_400_000;
    const cleanup = (days: number, active = true) => purgeBetaFeedback(
      state.database as Parameters<typeof purgeBetaFeedback>[0], now + days * day, active,
    );
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    await POST(request("POST", review()));
    await PUT(request("PUT", invite));
    await cleanup(83);
    expect(db.prepare("SELECT * FROM beta_feedback_invites").all()).toHaveLength(1);
    await cleanup(84);
    expect(db.prepare("SELECT * FROM beta_feedback_invites").all()).toHaveLength(0);
    clock.mockReturnValue(now + 85 * day);
    db.prepare("UPDATE sessions SET created_at=?, expires_at=?").run(Date.now(), Date.now() + 60_000);
    expect((await PUT(request("PUT", invite))).status).toBe(200);
    db.exec("INSERT INTO users VALUES ('sent','Second','second@local.invalid','','',0,0)");
    db.exec("INSERT INTO beta_feedback_invites SELECT 'sent',locale,requested_at,expires_at,requested_at+1 FROM beta_feedback_invites");
    expect(db.prepare("SELECT * FROM beta_feedback_invites").all()).toHaveLength(2);
    await cleanup(88, false);
    expect(db.prepare("SELECT * FROM beta_feedback_invites").all()).toHaveLength(0);
    expect(db.prepare("SELECT * FROM beta_feedback").all()).toHaveLength(1);
    await cleanup(89, false);
    expect(db.prepare("SELECT * FROM beta_feedback").all()).toHaveLength(0);
  });

  it("limits submissions while leaving withdrawals available", async () => {
    vi.spyOn(Date, "now").mockReturnValue(Date.now());
    await PUT(request("PUT", invite));
    for (let n = 0; n < 9; n++) expect((await POST(request("POST", review()))).status).toBe(202);
    const response = await POST(request("POST", review()));
    expect(response.status).toBe(429);
    expect(Number(response.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await DELETE(request("DELETE", { owner }))).status).toBe(200);
  });

  it("refuses extra fields, invalid content, stale accounts and implicit opt-ins", async () => {
    const body = review();
    for (const changes of [
      { score: 0 }, { score: 1.5 }, { score: 6 }, { score: undefined }, { message: " " },
      { message: "a".repeat(1001) }, { filmId: "unknown" }, { context: "walk" }, { latitude: 52.1 },
      { email: "private@local.invalid" }, { invite: true }, { locale: "fr" }, { id: "unknown" },
    ]) expect((await POST(request("POST", { ...body, ...changes }))).status).toBe(400);
    expect((await POST(request("POST", { ...body, owner: "other" }))).status).toBe(403);
    expect((await PUT(request("PUT", { ...invite, invite: false }))).status).toBe(400);
    expect((await DELETE(request("DELETE", { owner: "other" }))).status).toBe(403);
    expect((await POST(request("POST", { ...body, message: "a".repeat(7000) }))).status).toBe(413);
  });

  it("requires the beta, a same-origin request and a valid signed-in session", async () => {
    const actions = [
      () => GET(request("GET")), () => POST(request("POST", review())),
      () => PUT(request("PUT", invite)), () => DELETE(request("DELETE", { owner })),
    ];
    expect((await GET(request("GET", undefined, "https://other.invalid"))).status).toBe(403);
    expect((await POST(request("POST", review(), "https://other.invalid"))).status).toBe(403);
    state.token = "";
    for (const action of actions) expect((await action()).status).toBe(401);
    state.enabled = false;
    for (const action of actions) expect((await action()).status).toBe(404);
  });

  it("does not confirm a write when the schema is missing", async () => {
    db.exec("DROP TABLE beta_feedback");
    expect((await POST(request("POST", review()))).status).toBe(503);
  });
});

describe("feedback prompt", () => {
  const prompt = (locale: "nl" | "de" | "en") => renderToStaticMarkup(
    <NextIntlClientProvider locale={locale} messages={{}} timeZone="Europe/Amsterdam">
      <BetaFeedback context="film" filmId="L023" />
    </NextIntlClientProvider>,
  );
  beforeEach(() => { Object.assign(state, { user: owner, enabled: true, sessionError: false }); });
  it("starts collapsed in the selected language without loading a form or email details", () => {
    expect(prompt("nl")).toContain("Wat vond je van deze film?");
    expect(prompt("de")).toContain("Wie hat dir dieser Film gefallen?");
    const html = prompt("en");
    expect(html).toContain("What did you think of this film?");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toMatch(/<form|@|newsletter|L023/);
  });
  it("stays hidden on public pages, during outages and after the beta", () => {
    state.enabled = false;
    expect(prompt("nl")).toBe("");
    Object.assign(state, { enabled: true, sessionError: true });
    expect(prompt("nl")).toBe("");
    Object.assign(state, { sessionError: false, user: "" });
    expect(prompt("nl")).toBe("");
  });
});
