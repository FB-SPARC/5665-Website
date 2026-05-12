-- Migrate specs from Record<string,string> to array of {key_en,key_tr,value_en,value_tr}
-- Existing monolingual data is reset to empty; re-enter specs from the admin panel.
UPDATE robots SET specs = '[]'::jsonb;
ALTER TABLE robots ALTER COLUMN specs SET DEFAULT '[]'::jsonb;
