ALTER TABLE crises ADD COLUMN med_dose TEXT;
ALTER TABLE crises ADD COLUMN med_qty INTEGER;
ALTER TABLE crises ADD COLUMN med_relief_score INTEGER;
UPDATE crises SET med_relief_score = CASE med_relief WHEN 'sim' THEN 10 WHEN 'parcial' THEN 5 WHEN 'nao' THEN 0 END WHERE med_relief IS NOT NULL;
UPDATE crises SET foods = REPLACE(foods, '"glutamato"', '"ultraprocessados"') WHERE foods LIKE '%"glutamato"%';
