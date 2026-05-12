-- Add "featured" tier to sponsors (shown at top with no section heading)
ALTER TABLE sponsors DROP CONSTRAINT IF EXISTS sponsors_tier_check;
ALTER TABLE sponsors ADD CONSTRAINT sponsors_tier_check
  CHECK (tier IN ('featured', 'title', 'gold', 'silver', 'bronze'));
