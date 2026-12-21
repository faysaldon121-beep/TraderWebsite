-- Newsletter subscribers on Cloudflare D1.
--
-- The landing page is static; the email signup is the only thing on it that needs
-- a server. This is the one table that server needs, and it is the same shape as
-- the `Subscriber` table in the SQLite schema (src/lib/db.ts).
--
--   npx wrangler d1 execute easyqr --remote --file=migrations/0001_subscribers.sql
--
-- `Token` is the only secret: the unsubscribe link in every email carries it, and
-- it is stored in plain text because it must be looked up, not verified.

CREATE TABLE IF NOT EXISTS Subscriber (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed',
  token TEXT NOT NULL UNIQUE,
  source TEXT,
  created_at TEXT NOT NULL,
  unsubscribed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_subscriber_token ON Subscriber(token);
CREATE INDEX IF NOT EXISTS idx_subscriber_status ON Subscriber(status);
