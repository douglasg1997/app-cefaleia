CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  pass_hash TEXT NOT NULL,
  pass_salt TEXT NOT NULL,
  sex TEXT,
  weight_kg REAL,
  height_cm REAL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE crises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  at TEXT NOT NULL,
  intensity INTEGER,
  notes TEXT
);
CREATE INDEX idx_crises_user_day ON crises(user_id, day);
