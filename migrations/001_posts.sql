-- TERRA D1 — Posts table
-- Run: npx wrangler d1 execute terra-db --remote --file=./migrations/001_posts.sql

CREATE TABLE IF NOT EXISTS posts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  slug        TEXT    NOT NULL UNIQUE,
  track       TEXT,                         -- 'rust' | 'rpi' | 'log' | NULL
  phase       TEXT    NOT NULL DEFAULT 'Phase 0',
  sprint      TEXT    NOT NULL DEFAULT 'S1',
  title       TEXT    NOT NULL,
  title_th    TEXT    NOT NULL DEFAULT '',
  date        TEXT    NOT NULL,             -- ISO date YYYY-MM-DD
  difficulty  INTEGER NOT NULL DEFAULT 1 CHECK(difficulty BETWEEN 1 AND 4),
  excerpt     TEXT    NOT NULL DEFAULT '',
  content     TEXT    NOT NULL DEFAULT '',
  tags        TEXT    NOT NULL DEFAULT '[]',      -- JSON array of strings
  products    TEXT    NOT NULL DEFAULT '[]',      -- JSON array of {name,url}
  published   INTEGER NOT NULL DEFAULT 1 CHECK(published IN (0,1)),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_track ON posts(track);
CREATE INDEX IF NOT EXISTS idx_posts_date ON posts(date DESC);
