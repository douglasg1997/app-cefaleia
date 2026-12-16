ALTER TABLE crises ADD COLUMN pain_types TEXT NOT NULL DEFAULT '[]';
UPDATE crises SET pain_types = json_array(pain_type) WHERE pain_type IS NOT NULL;
