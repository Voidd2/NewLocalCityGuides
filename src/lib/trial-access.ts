import { canWatchFilm } from "../data/video-status";

type Database = NonNullable<CloudflareEnv["CWS_AUTH_DB"]>;
const schema = `CREATE TABLE IF NOT EXISTS trial_unlocks (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  film_id TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL
)`;

// Older D1 databases can be upgraded without requiring a first visit in a particular order.
export async function readTrialId(db: Database, userId: string): Promise<string | null> {
  const read = () => db.prepare("SELECT film_id FROM trial_unlocks WHERE user_id = ?")
    .bind(userId).first<{ film_id: string }>();
  try {
    return (await read())?.film_id ?? null;
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes("no such table: trial_unlocks")) throw error;
    await db.prepare(schema).bind().run();
    return (await read())?.film_id ?? null;
  }
}

export async function unlockTrial(db: Database, userId: string, id: string) {
  const existing = await readTrialId(db, userId);
  if (existing) return existing;
  // The primary key is the arbiter across devices, tabs and concurrent requests.
  await db.prepare(`INSERT INTO trial_unlocks (user_id, film_id, unlocked_at) VALUES (?, ?, ?)
    ON CONFLICT(user_id) DO NOTHING`).bind(userId, id, Date.now()).run();
  const unlocked = await readTrialId(db, userId);
  if (!unlocked) throw new Error("trial_unavailable");
  return unlocked;
}

export async function mayStreamFilm(db: CloudflareEnv["CWS_AUTH_DB"], userId: string, id: string, paid: boolean) {
  if (canWatchFilm(id, paid)) return true;
  if (!db) throw new Error("auth_database_unavailable");
  return id === await readTrialId(db, userId);
}
