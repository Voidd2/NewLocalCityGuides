-- Apply after local-guide.sql and auth-attempts.sql to CWS_AUTH_DB.
-- No account link, email address, route, GPS fix or IP in a review.
CREATE TABLE IF NOT EXISTS beta_feedback (
  id TEXT PRIMARY KEY NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('nl', 'en', 'de')),
  context TEXT NOT NULL CHECK (context IN ('dashboard', 'account', 'film', 'walk')),
  film_id TEXT CHECK (film_id IS NULL OR context = 'film'),
  score INTEGER CHECK (score IS NULL OR (typeof(score) = 'integer' AND score BETWEEN 1 AND 5)),
  message TEXT CHECK (message IS NULL OR length(trim(message)) BETWEEN 1 AND 1000),
  received_at INTEGER NOT NULL,
  CHECK (score IS NOT NULL OR message IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS beta_feedback_time ON beta_feedback(received_at);

-- A separate choice for one feedback invitation. No newsletter permission.
CREATE TABLE IF NOT EXISTS beta_feedback_invites (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('nl', 'en', 'de')),
  requested_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL CHECK (expires_at > requested_at),
  sent_at INTEGER
);
CREATE INDEX IF NOT EXISTS beta_feedback_expiry ON beta_feedback_invites(expires_at);
