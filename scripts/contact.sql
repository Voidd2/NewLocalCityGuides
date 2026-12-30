CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL CHECK (length(email) BETWEEN 3 AND 254),
  locale TEXT NOT NULL CHECK (locale IN ('nl','en','de')),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 5 AND 2000),
  received_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS contact_received ON contact_messages(received_at);
