-- Daily AI Digest tables for 视界课 · VisioLab
CREATE TABLE IF NOT EXISTS daily_editions (
  date TEXT PRIMARY KEY,
  headline TEXT NOT NULL,
  overview TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT '',
  source_count INTEGER NOT NULL DEFAULT 0,
  item_count INTEGER NOT NULL DEFAULT 0,
  generated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS daily_items (
  id TEXT PRIMARY KEY,
  edition_date TEXT NOT NULL,
  rank INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  orig_title TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  source_name TEXT NOT NULL,
  tier TEXT NOT NULL DEFAULT 'T2',
  category TEXT NOT NULL DEFAULT '行业动态',
  summary TEXT NOT NULL,
  published_at TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_daily_items_date_rank ON daily_items(edition_date, rank ASC);
