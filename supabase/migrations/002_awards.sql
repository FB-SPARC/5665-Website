CREATE TABLE IF NOT EXISTS awards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en text NOT NULL,
  title_tr text NOT NULL,
  event_en text NOT NULL,
  event_tr text NOT NULL,
  year int NOT NULL,
  category_en text,
  category_tr text,
  is_active boolean NOT NULL DEFAULT true,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE awards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read awards" ON awards FOR SELECT USING (true);
CREATE POLICY "Auth write awards" ON awards FOR ALL USING (auth.role() = 'authenticated');

-- Seed with real SPARC 5665 awards (they have 26 total)
INSERT INTO awards (title_en, title_tr, event_en, event_tr, year, category_en, category_tr, display_order) VALUES
  ('Chairman''s Award', 'Başkan Ödülü', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2024, 'Impact', 'Etki', 1),
  ('Engineering Inspiration Award', 'Mühendislik İlham Ödülü', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2023, 'Impact', 'Etki', 2),
  ('Rookie All-Star Award', 'En İyi Yeni Takım Ödülü', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2016, 'Rookie', 'Yeni Takım', 3),
  ('Industrial Design Award', 'Endüstriyel Tasarım Ödülü', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2022, 'Design', 'Tasarım', 4),
  ('Excellence in Engineering Award', 'Mühendislikte Mükemmellik Ödülü', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2021, 'Engineering', 'Mühendislik', 5),
  ('Regional Winner', 'Bölge Birincisi', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2023, 'Competition', 'Yarışma', 6),
  ('Regional Finalist', 'Bölge Finalisti', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2022, 'Competition', 'Yarışma', 7),
  ('Safety Award', 'Güvenlik Ödülü', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2020, 'Safety', 'Güvenlik', 8),
  ('Gracious Professionalism Award', 'Nezaket ve Profesyonellik Ödülü', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2019, 'Character', 'Karakter', 9),
  ('Imagery Award', 'Görsel Tasarım Ödülü', 'FIRST Turkey Regional', 'FIRST Türkiye Bölgesi', 2018, 'Design', 'Tasarım', 10)
ON CONFLICT DO NOTHING;
