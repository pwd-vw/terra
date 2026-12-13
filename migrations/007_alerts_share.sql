-- Alert rules for per-device threshold monitoring
CREATE TABLE IF NOT EXISTS alert_rules (
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  field TEXT NOT NULL,
  operator TEXT NOT NULL CHECK(operator IN ('>', '<', '>=', '<=')),
  threshold REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_alert_device ON alert_rules(device_id);

-- Share token for public read-only device telemetry page
ALTER TABLE devices ADD COLUMN share_token TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_dev_share ON devices(share_token) WHERE share_token IS NOT NULL;
