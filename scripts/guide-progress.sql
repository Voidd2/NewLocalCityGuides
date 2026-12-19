CREATE TABLE IF NOT EXISTS guide_progress (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  routes TEXT NOT NULL CHECK (json_valid(routes)),
  updated_at INTEGER NOT NULL
);
