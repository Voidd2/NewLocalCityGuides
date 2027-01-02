import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { isLocale, type Locale } from "../i18n/config";

import { SESSION_COOKIE, bytesToBase64Url, sha256, lookupSession, retiredDemo } from "./session-lookup";
export { SESSION_COOKIE };
const SESSION_LIFETIME_SECONDS = 60 * 60 * 24 * 30;

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  hasPaid: boolean;
};

type UserRow = {
  id: string;
  email: string;
  name: string;
  has_paid: number;
  password_hash: string;
  password_salt: string;
};

function base64UrlToBytes(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(base64);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function passwordHash(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    // Cloudflare Workers currently limits PBKDF2 to 100,000 iterations.
    { name: "PBKDF2", salt: base64UrlToBytes(salt), iterations: 100_000, hash: "SHA-256" },
    key,
    256,
  );
  return bytesToBase64Url(new Uint8Array(bits));
}

function randomToken(byteLength = 32) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export async function database() {
  const { env } = await getCloudflareContext({ async: true });
  if (!env.CWS_AUTH_DB) throw new Error("auth_database_unavailable");
  return env.CWS_AUTH_DB;
}

// Reserve an attempt before doing any password work. Use the same counters for
// both URL prefixes. A full network bucket cannot create new email buckets.
export async function authRetryAfter(
  request: Request, mode: "login" | "register" | "reset", email: string, now = Date.now(),
) {
  const db = await database();
  // A longer window for reset mail stops a stranger from flooding someone's inbox.
  const interval = mode === "reset" ? 60 * 60_000 : 5 * 60_000;
  const limits = { login: [60, 10], register: [20, 5], reset: [20, 3] }[mode];
  const expires = now - (now % interval) + interval;
  const seconds = Math.ceil((expires - now) / 1000);
  const network = request.headers.get("cf-connecting-ip") || "local";
  const reserve = async (label: string, limit: number) => {
    const bucket = await sha256(`${expires}:${mode}:${label}`);
    return db.prepare(`INSERT INTO auth_attempts (bucket, attempts, expires_at) VALUES (?, 1, ?)
      ON CONFLICT(bucket) DO UPDATE SET attempts = attempts + 1 WHERE attempts < ?`)
      .bind(bucket, expires, limit);
  };
  const networkLimit = await reserve(`network:${network}`, limits[0]);
  const [result] = await db.batch([
    networkLimit,
    db.prepare(`DELETE FROM auth_attempts WHERE bucket IN
      (SELECT bucket FROM auth_attempts WHERE expires_at <= ? LIMIT 100)`).bind(now),
  ]);
  if (!result.meta.changes) return seconds;
  const accountLimit = await reserve(`email:${email}`, limits[1]);
  return (await accountLimit.run()).meta.changes ? 0 : seconds;
}

function toUser(row: Pick<UserRow, "id" | "email" | "name" | "has_paid">): AuthUser {
  return { id: row.id, email: row.email, name: row.name, hasPaid: row.has_paid === 1 };
}

export function sessionCookie(value: string, maxAge = SESSION_LIFETIME_SECONDS) {
  return {
    name: SESSION_COOKIE,
    value,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function findUserByEmail(email: string) {
  const db = await database();
  const result = await db.prepare("SELECT id, email, name, has_paid, password_hash, password_salt FROM users WHERE email = ?").bind(email.trim().toLowerCase()).first<UserRow>();
  return result;
}

export async function verifyCredentials(email: string, password: string) {
  if (retiredDemo(email)) return null;
  const user = await findUserByEmail(email);
  if (!user) return null;
  const expected = await passwordHash(password, user.password_salt);
  if (expected.length !== user.password_hash.length) return null;
  let mismatch = 0;
  for (let index = 0; index < expected.length; index += 1) mismatch |= expected.charCodeAt(index) ^ user.password_hash.charCodeAt(index);
  return mismatch === 0 ? toUser(user) : null;
}

export async function readAccountLanguage(owner: string): Promise<Locale | null> {
  // Preferences must never block existing logins, including during rollout.
  try {
    const row = await (await database()).prepare("SELECT language FROM account_language WHERE user_id = ?")
      .bind(owner).first<{ language: string }>();
    return isLocale(row?.language) ? row.language : null;
  } catch {
    return null;
  }
}

export async function registerWithSession(
  input: { email: string; password: string; name: string }, language: Locale, previousToken?: string,
) {
  const email = input.email.trim().toLowerCase();
  if (retiredDemo(email)) throw new Error("email_exists");
  const name = input.name.trim();
  if (!/^\S+@\S+\.\S+$/.test(email) || name.length < 2 || input.password.length < 10) throw new Error("invalid_input");

  const db = await database();
  const id = crypto.randomUUID();
  const salt = randomToken(16);
  const hash = await passwordHash(input.password, salt);
  const { token, statements } = await prepareSession(db, id, previousToken);
  try {
    // Keep the address free for a retry if opening the first session fails.
    // D1 also preserves the previous browser session if any statement fails.
    await db.batch([
      db.prepare("INSERT INTO users (id, email, name, password_hash, password_salt, has_paid, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)")
        .bind(id, email, name, hash, salt, Date.now()),
      db.prepare("INSERT INTO account_language (user_id, language) VALUES (?, ?)").bind(id, language),
      ...statements,
    ]);
  } catch (error) {
    if (/unique constraint failed: users\.email/i.test(String(error))) throw new Error("email_exists");
    throw error;
  }
  return { user: { id, email, name, hasPaid: false } satisfies AuthUser, token };
}

async function prepareSession(db: Awaited<ReturnType<typeof database>>, userId: string, previousToken?: string) {
  const token = randomToken();
  const now = Date.now();
  const insert = db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
    .bind(await sha256(token), userId, now + SESSION_LIFETIME_SECONDS * 1000, now);
  const statements = [insert];
  if (previousToken) {
    statements.push(db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(previousToken)));
  }
  return { token, statements };
}

export async function createSession(userId: string, previousToken?: string) {
  const db = await database();
  const { token, statements } = await prepareSession(db, userId, previousToken);
  if (statements.length === 1) await statements[0].run();
  else await db.batch(statements);
  return token;
}

// Also signs out every other device. The caller must verify the current password first.
export async function replacePassword(userId: string, password: string) {
  const db = await database();
  const salt = randomToken(16);
  const hash = await passwordHash(password, salt);
  const { token, statements } = await prepareSession(db, userId);
  await db.batch([
    db.prepare("UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?").bind(hash, salt, userId),
    db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId),
    ...statements,
  ]);
  return token;
}

const RESET_LIFETIME = 60 * 60_000;

// Keep one link per account. Remembering the current salt retires the link as soon
// as the password changes in any other way.
export async function createPasswordReset(email: string, now = Date.now()) {
  const user = retiredDemo(email) ? null : await findUserByEmail(email);
  if (!user) return null;
  const db = await database();
  const token = randomToken();
  await db.batch([
    db.prepare("DELETE FROM password_resets WHERE expires_at <= ?").bind(now),
    db.prepare(`INSERT INTO password_resets (user_id, token_hash, password_salt, expires_at) VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET token_hash = excluded.token_hash,
        password_salt = excluded.password_salt, expires_at = excluded.expires_at`)
      .bind(user.id, await sha256(token), user.password_salt, now + RESET_LIFETIME),
  ]);
  return { token, email: user.email, language: await readAccountLanguage(user.id) };
}

// Signs out every device. Returns false for a used, replaced or expired link.
export async function resetPassword(token: string, password: string, now = Date.now()) {
  const db = await database();
  const hashed = await sha256(token);
  const valid = `SELECT r.user_id FROM password_resets AS r JOIN users AS u
    ON u.id = r.user_id AND u.password_salt = r.password_salt WHERE r.token_hash = ? AND r.expires_at > ?`;
  if (!await db.prepare(valid).bind(hashed, now).first()) return false;
  const salt = randomToken(16);
  const hash = await passwordHash(password, salt);
  // Check the link again in the transaction, so it works only once. The new random
  // salt identifies the account that this request actually changed.
  const [changed] = await db.batch([
    db.prepare(`UPDATE users SET password_hash = ?, password_salt = ? WHERE id = (${valid})`).bind(hash, salt, hashed, now),
    db.prepare("DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE password_salt = ?)").bind(salt),
    db.prepare("DELETE FROM password_resets WHERE token_hash = ?").bind(hashed),
  ]);
  return changed.meta.changes === 1;
}

// Name each table instead of relying on ON DELETE CASCADE in older databases.
// Optional features may not have created their table in every environment yet.
const accountTables = ["sessions", "trial_unlocks", "account_language", "guide_progress", "walk_preferences", "password_resets"];

export async function deleteAccount(userId: string) {
  const db = await database();
  const found = await db.prepare("SELECT group_concat(name) AS names FROM sqlite_master WHERE type = ?")
    .bind("table").first<{ names: string }>();
  const existing = new Set(found?.names?.split(","));
  await db.batch([
    ...(existing.has("contact_messages")
      ? [db.prepare("DELETE FROM contact_messages WHERE id = ?").bind(`guide-interest:${userId}`)] : []),
    ...accountTables.filter(table => existing.has(table))
      .map(table => db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).bind(userId)),
    db.prepare("DELETE FROM users WHERE id = ?").bind(userId),
  ]);
}

export async function getUserFromSession(token: string | undefined) {
  const row = await lookupSession(token, database);
  return row ? toUser(row) : null;
}

export async function deleteSession(token: string | undefined) {
  if (!token) return;
  const db = await database();
  await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
}
