-- IoT SaaS tables: users, devices, telemetry
-- Run: npx wrangler d1 execute terra-db --remote --file=./migrations/006_saas_tables.sql

CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY,
  google_id  TEXT UNIQUE NOT NULL,
  email      TEXT UNIQUE NOT NULL,
  name       TEXT NOT NULL,
  avatar_url TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS devices (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  device_type TEXT NOT NULL DEFAULT 'generic',
  api_key     TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  last_seen   TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS telemetry (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id   TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  payload     TEXT NOT NULL,
  received_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_tel_device ON telemetry(device_id, received_at DESC);
CREATE INDEX IF NOT EXISTS idx_dev_user   ON devices(user_id);
CREATE INDEX IF NOT EXISTS idx_dev_key    ON devices(api_key);
