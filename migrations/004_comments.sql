-- Comments & Replies system
-- Run: npx wrangler d1 execute terra-db --remote --file=./migrations/004_comments.sql

CREATE TABLE IF NOT EXISTS comments (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  post_slug  TEXT    NOT NULL,
  parent_id  INTEGER DEFAULT NULL REFERENCES comments(id) ON DELETE CASCADE,
  author     TEXT    NOT NULL CHECK(length(author) BETWEEN 1 AND 60),
  content    TEXT    NOT NULL CHECK(length(content) BETWEEN 5 AND 2000),
  approved   INTEGER NOT NULL DEFAULT 0 CHECK(approved IN (0,1,2)), -- 0=pending 1=approved 2=rejected
  spam_score INTEGER NOT NULL DEFAULT 0,
  ip_hash    TEXT    NOT NULL DEFAULT '',
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_cmt_slug   ON comments(post_slug, approved, created_at);
CREATE INDEX IF NOT EXISTS idx_cmt_parent ON comments(parent_id);
CREATE INDEX IF NOT EXISTS idx_cmt_ip     ON comments(ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_cmt_mod    ON comments(approved, created_at DESC);
