CREATE TABLE IF NOT EXISTS account_language (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('nl', 'en', 'de'))
);
