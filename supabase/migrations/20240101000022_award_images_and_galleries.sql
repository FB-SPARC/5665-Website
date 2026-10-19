-- Trophy images and team galleries are intentionally separate.
-- Applying this migration also backfills existing awards and installs the
-- automatic image resolver for future manual and TBA-created awards.
BEGIN;

CREATE TABLE IF NOT EXISTS public.award_image_catalog (
  id text PRIMARY KEY,
  family text NOT NULL,
  title text NOT NULL,
  image_url text NOT NULL CHECK (image_url ~ '^https://'),
  source_url text NOT NULL CHECK (source_url ~ '^https://'),
  season int CHECK (season >= 1992),
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS award_image_catalog_family_idx
  ON public.award_image_catalog (family, season) WHERE is_active;
ALTER TABLE public.award_image_catalog ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public active trophy references" ON public.award_image_catalog;
CREATE POLICY "Public active trophy references" ON public.award_image_catalog
  FOR SELECT TO anon, authenticated USING (is_active OR auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Authenticated manage trophy references" ON public.award_image_catalog;
CREATE POLICY "Authenticated manage trophy references" ON public.award_image_catalog
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT SELECT ON public.award_image_catalog TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.award_image_catalog TO authenticated;

ALTER TABLE public.awards
  ADD COLUMN IF NOT EXISTS image_override_url text CHECK (image_override_url IS NULL OR image_override_url ~ '^https://'),
  ADD COLUMN IF NOT EXISTS auto_image_url text,
  ADD COLUMN IF NOT EXISTS auto_image_source_url text,
  ADD COLUMN IF NOT EXISTS auto_image_catalog_id text REFERENCES public.award_image_catalog(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS image_match_status text NOT NULL DEFAULT 'missing'
    CHECK (image_match_status IN ('season', 'family', 'missing'));

COMMENT ON COLUMN public.awards.image_override_url IS
  'Admin override. Render coalesce(image_override_url, auto_image_url). Automatic refresh never writes this field.';
COMMENT ON COLUMN public.awards.image_match_status IS
  'Family references show the shared trophy shape; historical engraving and edition may differ.';

CREATE OR REPLACE FUNCTION public.award_image_normalize(value text)
RETURNS text LANGUAGE sql IMMUTABLE STRICT SET search_path = public
AS $fn$
  SELECT trim(regexp_replace(
    regexp_replace(
      replace(replace(replace(
        translate(lower(value), 'ıİşğüöçâîûé', 'iisguocaiue'), '’', ''''), '‘', ''''),
        'chairman''s', 'impact'),
      '(sponsored by|in honor of).*$', '', 'g'),
    '[^a-z0-9]+', ' ', 'g'));
$fn$;

CREATE OR REPLACE FUNCTION public.award_image_family(award_title text, event_title text)
RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path = public
AS $fn$
DECLARE
  title text := public.award_image_normalize(coalesce(award_title, ''));
  event text := public.award_image_normalize(coalesce(event_title, ''));
  level text;
BEGIN
  IF event ~ 'district championship' THEN level := 'district-championship';
  ELSIF event ~ 'division|einstein|championship' THEN level := 'division';
  ELSIF event ~ 'district' THEN level := 'district';
  ELSE level := 'regional'; END IF;

  IF title ~ 'impact' AND title !~ 'finalist' THEN RETURN 'impact-' || level;
  ELSIF title ~ 'woodie flowers' THEN RETURN 'woodie-regional';
  ELSIF title ~ 'engineering inspiration' AND level = 'division' THEN RETURN 'engineering-inspiration-division';
  ELSIF title ~ '^(regional |district |championship |division )?(winner|winners)$' THEN RETURN 'winner-' || level;
  ELSIF title ~ '^(regional |district |championship |division )?(finalist|finalists)$' THEN
    IF level = 'division' THEN RETURN 'finalist-division'; END IF;
    RETURN 'judged-' || level;
  ELSIF title ~ 'impact.*finalist|engineering|sustainability|judges|gracious professionalism|imagery|rookie|entrepreneurship|safety|quality|creativity|innovation|control|autonomous|leadership|dean s list|team spirit|industrial design' THEN
    RETURN 'judged-' || level;
  END IF;
  -- Unknown award types remain visible and can be given an admin override.
  RETURN NULL;
END;
$fn$;

CREATE OR REPLACE FUNCTION public.resolve_award_trophy_image()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $fn$
DECLARE
  reference public.award_image_catalog%ROWTYPE;
BEGIN
  SELECT * INTO reference FROM public.award_image_catalog
    WHERE is_active AND family = public.award_image_family(NEW.title_en, NEW.event_en)
      AND (season = NEW.year OR season IS NULL)
    ORDER BY (season = NEW.year) DESC NULLS LAST, updated_at DESC, id
    LIMIT 1;
  NEW.auto_image_url := reference.image_url;
  NEW.auto_image_source_url := reference.source_url;
  NEW.auto_image_catalog_id := reference.id;
  NEW.image_match_status := CASE WHEN reference.id IS NULL THEN 'missing'
    WHEN reference.season = NEW.year THEN 'season' ELSE 'family' END;
  RETURN NEW;
END;
$fn$;
DROP TRIGGER IF EXISTS awards_resolve_trophy ON public.awards;
CREATE TRIGGER awards_resolve_trophy
  BEFORE INSERT OR UPDATE OF title_en, event_en, year ON public.awards
  FOR EACH ROW EXECUTE FUNCTION public.resolve_award_trophy_image();

CREATE OR REPLACE FUNCTION public.refresh_award_trophy_images()
RETURNS bigint LANGUAGE plpgsql SET search_path = public
AS $fn$
DECLARE refreshed bigint;
BEGIN
  UPDATE public.awards SET title_en = title_en;
  GET DIAGNOSTICS refreshed = ROW_COUNT;
  RETURN refreshed;
END;
$fn$;
REVOKE ALL ON FUNCTION public.refresh_award_trophy_images() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.refresh_award_trophy_images() TO authenticated;

CREATE OR REPLACE FUNCTION public.refresh_awards_after_catalog_change()
RETURNS trigger LANGUAGE plpgsql SET search_path = public
AS $fn$
BEGIN
  PERFORM public.refresh_award_trophy_images();
  RETURN NULL;
END;
$fn$;
DROP TRIGGER IF EXISTS award_catalog_refresh_awards ON public.award_image_catalog;
CREATE TRIGGER award_catalog_refresh_awards
  AFTER INSERT OR UPDATE OR DELETE ON public.award_image_catalog
  FOR EACH STATEMENT EXECUTE FUNCTION public.refresh_awards_after_catalog_change();

-- Source: the public FRC FIRST Awards Store catalog, retrieved 2026-10-19.
-- Season-neutral references intentionally do not assert an exact older edition.
INSERT INTO public.award_image_catalog (id, family, title, image_url, source_url) VALUES
  ('regional-judged', 'judged-regional', 'Judged Trophy - Regional Events',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/158_b6143cbc-3eee-4982-b64e-d2d75e10e9de.jpg?v=1714493145',
   'https://frb.firstinspiresawards.com/products/judged-trophy-district-events'),
  ('district-judged', 'judged-district', 'Judged Trophy - District Events',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/frc105atr.jpg?v=1714493169',
   'https://frb.firstinspiresawards.com/products/judged-trophy-regional-events'),
  ('district-championship-judged', 'judged-district-championship', 'Judged Trophy - District Championship',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/181.jpg?v=1712090112',
   'https://frb.firstinspiresawards.com/products/judged-trophy-district-championship'),
  ('division-judged', 'judged-division', 'Judged Trophy - Division Level',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/193.jpg?v=1712090131',
   'https://frb.firstinspiresawards.com/products/judged-trophy-division-level'),
  ('regional-impact', 'impact-regional', 'FIRST Impact Award - Regional',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/165.jpg?v=1712090097',
   'https://frb.firstinspiresawards.com/products/first%C2%AE-impact-award-regional'),
  ('district-impact', 'impact-district', 'FIRST Impact Award - District Events',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/164.jpg?v=1712090095',
   'https://frb.firstinspiresawards.com/products/first%C2%AE-impact-award-district-events'),
  ('district-championship-impact', 'impact-district-championship', 'FIRST Impact Award - District Championship',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/177.png?v=1712090100',
   'https://frb.firstinspiresawards.com/products/first%C2%AE-impact-award-district-championship'),
  ('championship-impact', 'impact-division', 'Championship FIRST Impact Award',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/198.jpg?v=1712090145',
   'https://frb.firstinspiresawards.com/products/championship-first%C2%AE-impact-award'),
  ('woodie-regional', 'woodie-regional', 'International FIRST Impact Award and Woodie Flowers Finalist',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/110.jpg?v=1712090047',
   'https://frb.firstinspiresawards.com/products/international-first%C2%AE-impact-award-and-woodie-flowers-finalist'),
  ('division-inspiration', 'engineering-inspiration-division', 'Division Engineering Inspiration Award',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/192.jpg?v=1712090129',
   'https://frb.firstinspiresawards.com/products/division-engineering-inspiration-award'),
  ('regional-winner', 'winner-regional', 'Winner Alliance - Regional Events',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/159.jpg?v=1712090086',
   'https://frb.firstinspiresawards.com/products/winner-alliance-regional-events'),
  ('district-winner', 'winner-district', 'Winner Alliance - District Events',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/145.jpg?v=1712090069',
   'https://frb.firstinspiresawards.com/products/winner-alliance-district-events'),
  ('district-championship-winner', 'winner-district-championship', 'Winner Alliance - District Championship',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/185.jpg?v=1712090115',
   'https://frb.firstinspiresawards.com/products/winner-alliance-district-championship'),
  ('division-winner', 'winner-division', 'Division Winner Trophy',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/195.jpg?v=1712090137',
   'https://frb.firstinspiresawards.com/products/division-winner-trophy'),
  ('division-finalist', 'finalist-division', 'Division Finalist Trophy',
   'https://cdn.shopify.com/s/files/1/0651/1653/6996/files/194.jpg?v=1712090134',
   'https://frb.firstinspiresawards.com/products/division-finalist-trophy')
ON CONFLICT (id) DO NOTHING;

-- Backfill includes inactive and historic awards; no existing content is removed.
SELECT public.refresh_award_trophy_images();

CREATE TABLE IF NOT EXISTS public.award_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  award_id uuid NOT NULL REFERENCES public.awards(id) ON DELETE CASCADE,
  image_url text NOT NULL CHECK (image_url ~ '^https://'),
  storage_path text NOT NULL UNIQUE CHECK (split_part(storage_path, '/', 1) = award_id::text),
  caption_en text NOT NULL DEFAULT '',
  caption_tr text NOT NULL DEFAULT '',
  display_order int NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_cover boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS award_photos_order_idx ON public.award_photos (award_id, display_order, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS award_photos_one_cover_idx ON public.award_photos (award_id) WHERE is_cover;
ALTER TABLE public.award_photos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public published award photos" ON public.award_photos;
CREATE POLICY "Public published award photos" ON public.award_photos
  FOR SELECT TO anon USING (is_published AND EXISTS (
    SELECT 1 FROM public.awards WHERE awards.id = award_id AND awards.is_active
  ));
DROP POLICY IF EXISTS "Authenticated manage award photos" ON public.award_photos;
CREATE POLICY "Authenticated manage award photos" ON public.award_photos
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT SELECT ON public.award_photos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.award_photos TO authenticated;

-- Switch covers atomically; a cover can never point to another award's photo.
CREATE OR REPLACE FUNCTION public.set_award_cover_photo(p_award_id uuid, p_photo_id uuid)
RETURNS void LANGUAGE plpgsql SET search_path = public
AS $fn$
BEGIN
  PERFORM id FROM public.awards WHERE id = p_award_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Award not found'; END IF;
  IF p_photo_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.award_photos WHERE id = p_photo_id AND award_id = p_award_id
  ) THEN RAISE EXCEPTION 'Photo does not belong to this award'; END IF;
  UPDATE public.award_photos SET is_cover = false WHERE award_id = p_award_id AND is_cover;
  IF p_photo_id IS NOT NULL THEN
    UPDATE public.award_photos SET is_cover = true WHERE id = p_photo_id AND award_id = p_award_id;
  END IF;
END;
$fn$;
REVOKE ALL ON FUNCTION public.set_award_cover_photo(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_award_cover_photo(uuid, uuid) TO authenticated;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('award-photos', 'award-photos', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
DROP POLICY IF EXISTS "Authenticated list award photos" ON storage.objects;
CREATE POLICY "Authenticated list award photos" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'award-photos');
DROP POLICY IF EXISTS "Authenticated upload award photos" ON storage.objects;
CREATE POLICY "Authenticated upload award photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'award-photos' AND EXISTS (SELECT 1 FROM public.awards WHERE id::text = split_part(name, '/', 1))
);
DROP POLICY IF EXISTS "Authenticated update award photos" ON storage.objects;
CREATE POLICY "Authenticated update award photos" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'award-photos') WITH CHECK (bucket_id = 'award-photos' AND EXISTS (
    SELECT 1 FROM public.awards WHERE id::text = split_part(name, '/', 1)
  ));
DROP POLICY IF EXISTS "Authenticated delete award photos" ON storage.objects;
CREATE POLICY "Authenticated delete award photos" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'award-photos');

COMMIT;
