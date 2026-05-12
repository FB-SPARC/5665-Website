-- Add home_order to awards: null = not shown, 1-6 = position on home page
ALTER TABLE awards ADD COLUMN IF NOT EXISTS home_order int DEFAULT NULL;
