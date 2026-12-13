-- Migration 008: Decouple terra-db from local users table.
-- After this migration, user identity comes from bs4u-auth JWT (sub claim).
-- devices.user_id remains TEXT — enforced by session, not DB FK.

-- Step 1: Recreate devices without FK to users
CREATE TABLE devices_v2 (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL,
  name         TEXT NOT NULL,
  device_type  TEXT NOT NULL DEFAULT 'generic',
  api_key      TEXT UNIQUE NOT NULL,
  description  TEXT NOT NULL DEFAULT '',
  last_seen    TEXT,
  share_token  TEXT,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO devices_v2 SELECT * FROM devices;
DROP TABLE devices;
ALTER TABLE devices_v2 RENAME TO devices;
CREATE INDEX IF NOT EXISTS idx_dev_user  ON devices(user_id);
CREATE INDEX IF NOT EXISTS idx_dev_key   ON devices(api_key);
CREATE UNIQUE INDEX IF NOT EXISTS idx_dev_share ON devices(share_token) WHERE share_token IS NOT NULL;

-- Step 2: Drop terra-local users table (identity now lives in bs4u-auth-db)
DROP TABLE IF EXISTS users;
