CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  address_key TEXT PRIMARY KEY NOT NULL,
  email TEXT,
  locale TEXT NOT NULL CHECK (locale IN ('nl', 'en', 'de')),
  city TEXT NOT NULL DEFAULT 'Leiden' CHECK (city = 'Leiden'),
  future_cities INTEGER NOT NULL CHECK (future_cities IN (0, 1)),
  source TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  consent_text TEXT NOT NULL,
  requested_at INTEGER NOT NULL,
  confirmed_at INTEGER,
  withdrawn_at INTEGER,
  confirm_hash TEXT UNIQUE,
  unsubscribe_hash TEXT NOT NULL UNIQUE,
  provider TEXT NOT NULL CHECK (provider IN ('local', 'mailerlite')),
  sync_action TEXT CHECK (sync_action IN ('join', 'remove')),
  CHECK (withdrawn_at IS NOT NULL OR email IS NOT NULL),
  CHECK (confirm_hash IS NULL OR (confirmed_at IS NULL AND withdrawn_at IS NULL))
);
CREATE INDEX IF NOT EXISTS newsletter_pending ON newsletter_subscriptions(requested_at) WHERE confirmed_at IS NULL;
CREATE INDEX IF NOT EXISTS newsletter_active_dates ON newsletter_subscriptions(requested_at) WHERE confirmed_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS newsletter_withdrawn ON newsletter_subscriptions(withdrawn_at);
CREATE TABLE IF NOT EXISTS newsletter_rate (
  bucket TEXT PRIMARY KEY NOT NULL,
  requests INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS newsletter_rate_expiry ON newsletter_rate(expires_at);
