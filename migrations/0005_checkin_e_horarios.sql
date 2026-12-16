-- Horario do remedio, intensidade por faixa, revisao de gatilhos, periodo (sem hora) e check-in diario.
ALTER TABLE crises ADD COLUMN med_at TEXT;
ALTER TABLE crises ADD COLUMN intensity_approx INTEGER;
ALTER TABLE crises ADD COLUMN triggers_reviewed INTEGER;
ALTER TABLE crises ADD COLUMN period TEXT;

CREATE TABLE dias (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  sleep_hours REAL,
  stress INTEGER,
  habits TEXT NOT NULL DEFAULT '[]',
  foods TEXT NOT NULL DEFAULT '[]',
  foods_other TEXT,
  PRIMARY KEY (user_id, day)
);
CREATE INDEX idx_dias_user_day ON dias(user_id, day);
