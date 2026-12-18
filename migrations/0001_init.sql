-- Initial D1 schema for 视界课 · VisioLab
CREATE TABLE IF NOT EXISTS resource_likes (
  item_id TEXT NOT NULL,
  voter_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (item_id, voter_hash)
);

CREATE INDEX IF NOT EXISTS idx_resource_likes_item ON resource_likes(item_id);

CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  category TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT '英',
  description TEXT NOT NULL,
  submitter TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_submissions_status_created ON submissions(status, created_at DESC);
