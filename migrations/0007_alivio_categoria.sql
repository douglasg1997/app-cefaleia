-- Mantém as notas históricas. Não há como saber quais vieram de atalhos.
ALTER TABLE crises ADD COLUMN med_relief_kind TEXT
  CHECK (med_relief_kind IS NULL OR med_relief_kind IN ('nao', 'parcial', 'sim') AND med_relief_score IS NULL);
