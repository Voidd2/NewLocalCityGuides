import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPasswordReset, deleteAccount, getUserFromSession, registerWithSession, replacePassword, resetPassword, verifyCredentials } from "../src/lib/auth-server";
import { completePasswordReset, requestPasswordReset } from "../src/lib/password-reset";

const state = vi.hoisted(() => ({ database: {}, tasks: [] as (() => Promise<void>)[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({}) }));
vi.mock("next/server", () => ({ after: (task: () => Promise<void>) => { state.tasks.push(task); } }));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: { CWS_AUTH_DB: state.database } }),
}));

const email = "sam@example.invalid";
const old = "old password 123";
const next = "new password 456";
const post = (body: unknown, origin = "https://local.test") => new Request("https://local.test/api/session/reset", {
  method: "POST", headers: { "content-type": "application/json", origin }, body: JSON.stringify(body),
});
async function runTasks() {
  for (const task of state.tasks.splice(0)) await task();
}

describe("password recovery", () => {
  let db: DatabaseSync;
  let owner: string;
  let session: string;
  const mail = vi.fn<typeof fetch>();

  beforeEach(async () => {
    db = new DatabaseSync(":memory:");
    for (const file of ["local-guide", "account-language", "auth-attempts", "password-resets"]) {
      db.exec(readFileSync(`scripts/${file}.sql`, "utf8"));
    }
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
    state.tasks = [];
    mail.mockReset().mockImplementation(async () => new Response("{}"));
    vi.stubGlobal("fetch", mail);
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("CWS_MAIL_FROM", "CityWalkStories <noreply@example.invalid>");
    const created = await registerWithSession({ email, name: "Sam", password: old }, "de");
    owner = created.user.id;
    session = created.token;
  });
  afterEach(() => { db.close(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it("mails a link in the account language that changes the password once and signs out every device", async () => {
    expect((await requestPasswordReset(post({ email: " SAM@example.invalid ", locale: "nl" }))).status).toBe(202);
    expect(mail).not.toHaveBeenCalled();
    await runTasks();
    const message = JSON.parse(String(mail.mock.calls[0][1]?.body));
    expect(message.to).toEqual([email]);
    expect(message.subject).toContain("Passwort");
    const token = /https:\/\/citywalkstories\.com\/de\/login\/reset#token=([A-Za-z0-9_-]{43})\n/.exec(message.text)![1];
    expect(JSON.stringify(db.prepare("SELECT * FROM password_resets").all())).not.toContain(token);

    expect((await completePasswordReset(post({ token, password: "short" }))).status).toBe(400);
    expect((await completePasswordReset(post({ token, password: next }))).status).toBe(200);
    expect(await verifyCredentials(email, old)).toBeNull();
    expect((await verifyCredentials(email, next))?.id).toBe(owner);
    expect(await getUserFromSession(session)).toBeNull();
    expect((await completePasswordReset(post({ token, password: "another password" }))).status).toBe(410);
    expect((await verifyCredentials(email, next))?.id).toBe(owner);
  });

  it("answers the same for an unknown address without sending mail", async () => {
    const known = await requestPasswordReset(post({ email, locale: "en" }));
    await runTasks();
    const unknown = await requestPasswordReset(post({ email: "nobody@example.invalid", locale: "en" }));
    await runTasks();
    expect([unknown.status, await unknown.text()]).toEqual([known.status, await known.text()]);
    expect(mail).toHaveBeenCalledOnce();
  });

  it("limits mail per address, rejects foreign pages and stays closed without a mail service", async () => {
    for (let count = 0; count < 3; count++) {
      expect((await requestPasswordReset(post({ email, locale: "en" }))).status).toBe(202);
    }
    expect((await requestPasswordReset(post({ email, locale: "en" }))).status).toBe(429);
    expect((await requestPasswordReset(post({ email, locale: "en" }, "https://other.test"))).status).toBe(403);
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await requestPasswordReset(post({ email: "b@example.invalid", locale: "en" }))).status).toBe(503);
  });

  it("keeps personal data out of the log when the mail service fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    mail.mockImplementation(async () => new Response(email, { status: 500 }));
    await requestPasswordReset(post({ email, locale: "en" }));
    await runTasks();
    expect(log.mock.calls).toEqual([["password_reset_mail_failed", "mail_status_500"]]);
    log.mockRestore();
  });

  it("retires links that are expired, replaced or older than the current password", async () => {
    const expired = (await createPasswordReset(email, Date.now() - 3_600_001))!;
    expect(await resetPassword(expired.token, next)).toBe(false);
    const replaced = (await createPasswordReset(email))!;
    const current = (await createPasswordReset(email))!;
    expect(await resetPassword(replaced.token, next)).toBe(false);
    const open = await replacePassword(owner, "changed in account");
    expect(await resetPassword(current.token, next)).toBe(false);
    expect((await getUserFromSession(open))?.id).toBe(owner);
  });

  it("leaves other accounts alone and disappears with the account", async () => {
    const other = await registerWithSession({ email: "ana@example.invalid", name: "Ana", password: old }, "en");
    const { token } = (await createPasswordReset(email))!;
    expect(await resetPassword(token, next)).toBe(true);
    expect((await getUserFromSession(other.token))?.id).toBe(other.user.id);
    expect((await verifyCredentials("ana@example.invalid", old))?.id).toBe(other.user.id);
    await createPasswordReset(email);
    await deleteAccount(owner);
    expect(db.prepare("SELECT COUNT(*) AS n FROM password_resets").get()?.n).toBe(0);
  });
});
