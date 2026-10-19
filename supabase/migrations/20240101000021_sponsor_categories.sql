-- Collapse sponsor tiers while preserving sponsor details and display order.
BEGIN;

ALTER TABLE sponsors DROP CONSTRAINT IF EXISTS sponsors_tier_check;

UPDATE sponsors
SET tier = CASE
  WHEN tier IN ('featured', 'main') THEN 'main'
  ELSE 'supporting'
END
WHERE tier NOT IN ('main', 'supporting');

ALTER TABLE sponsors ADD CONSTRAINT sponsors_tier_check
  CHECK (tier IN ('main', 'supporting'));

COMMIT;
