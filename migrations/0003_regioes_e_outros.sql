ALTER TABLE crises ADD COLUMN sides TEXT NOT NULL DEFAULT '[]';
ALTER TABLE crises ADD COLUMN pain_type_other TEXT;
ALTER TABLE crises ADD COLUMN irradiation_other TEXT;
UPDATE crises SET sides = json_array(side) WHERE side IS NOT NULL;
