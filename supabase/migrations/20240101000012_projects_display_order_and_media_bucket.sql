-- 1. Add display_order to projects
ALTER TABLE projects ADD COLUMN display_order integer NOT NULL DEFAULT 0;

-- 2. Create media storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true);
CREATE POLICY "Auth upload media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media');
CREATE POLICY "Public read media" ON storage.objects FOR SELECT TO public USING (bucket_id = 'media');
CREATE POLICY "Auth delete media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'media');
