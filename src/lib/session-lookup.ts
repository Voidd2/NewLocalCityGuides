// Shared by Next and the streaming Worker. Only a live session in D1 grants access.
export const SESSION_COOKIE = "cws_session";

// A former demo login was included in historical, public documentation.
// Retire that identity for new and existing sessions, including the media Worker.
export const retiredDemo = (email: string) => email.trim().toLowerCase() === "test@citywalkstories.com";

export function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToBase64Url(new Uint8Array(digest));
}

export async function lookupSession(token: string | undefined, database: () => Promise<NonNullable<CloudflareEnv["CWS_AUTH_DB"]>>) {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const db = await database();
  // SQLite can store text in an INTEGER column and sorts it after every number.
  // A malformed expiry must never leave a session valid indefinitely.
  const row = await db.prepare(`SELECT users.id, users.email, users.name, users.has_paid
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND typeof(sessions.expires_at) = 'integer'
      AND sessions.expires_at > ?`)
    .bind(await sha256(token), Date.now()).first<{ id: string; email: string; name: string; has_paid: number }>();
  return row && !retiredDemo(row.email) ? row : null;
}
