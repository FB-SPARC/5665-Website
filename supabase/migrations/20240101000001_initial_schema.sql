-- Countdown widget
CREATE TABLE IF NOT EXISTS countdown (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en text NOT NULL,
  title_tr text NOT NULL,
  target_date timestamptz NOT NULL,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Sponsors
CREATE TABLE IF NOT EXISTS sponsors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text NOT NULL,
  website_url text,
  tier text NOT NULL CHECK (tier IN ('title', 'gold', 'silver', 'bronze')),
  display_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Team members
CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role_en text NOT NULL,
  role_tr text NOT NULL,
  photo_url text,
  is_mentor boolean NOT NULL DEFAULT false,
  display_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Projects
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title_en text NOT NULL,
  title_tr text NOT NULL,
  description_en text,
  description_tr text,
  cover_image_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Robots
CREATE TABLE IF NOT EXISTS robots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year int UNIQUE NOT NULL,
  name text NOT NULL,
  description_en text,
  description_tr text,
  images jsonb DEFAULT '[]',
  specs jsonb DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Site settings (about text, social links, contact email, etc.)
CREATE TABLE IF NOT EXISTS site_settings (
  key text PRIMARY KEY,
  value_en text,
  value_tr text,
  updated_at timestamptz DEFAULT now()
);

-- Seed default site settings
INSERT INTO site_settings (key, value_en, value_tr) VALUES
  ('about_title', 'More Than a Robotics Team', 'Bir Robotik Takımından Fazlası'),
  ('about_body', 'Founded in 2015, Fenerbahçe Sönmez SPARC Robotics is a community united by a common vision. With 94 members, 26 awards, 19 robots built, and 100+ graduates, we push the boundaries of what students can achieve.', '2015 yılında kurulan Fenerbahçe Sönmez SPARC Robotics, ortak bir vizyon etrafında birleşmiş bir topluluktur. 94 üye, 26 ödül, 19 robot ve 100''den fazla mezunla öğrencilerin başarabileceklerinin sınırlarını zorluyoruz.'),
  ('contact_email', 'info@sparc5665.com', 'info@sparc5665.com'),
  ('instagram_url', 'https://www.instagram.com/sparc5665', 'https://www.instagram.com/sparc5665'),
  ('youtube_url', '', ''),
  ('twitter_url', '', ''),
  ('hero_tagline_en', 'Building the Future, One Robot at a Time', 'Building the Future, One Robot at a Time'),
  ('hero_tagline_tr', 'Geleceği İnşa Ediyoruz, Bir Robot Bir Seferde', 'Geleceği İnşa Ediyoruz, Bir Robot Bir Seferde')
ON CONFLICT (key) DO NOTHING;

-- RLS: Allow public read on all tables
ALTER TABLE countdown ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE robots ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read countdown" ON countdown FOR SELECT USING (true);
CREATE POLICY "Public read sponsors" ON sponsors FOR SELECT USING (true);
CREATE POLICY "Public read team_members" ON team_members FOR SELECT USING (true);
CREATE POLICY "Public read projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Public read robots" ON robots FOR SELECT USING (true);
CREATE POLICY "Public read site_settings" ON site_settings FOR SELECT USING (true);

-- Admin write (authenticated users only)
CREATE POLICY "Auth write countdown" ON countdown FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write sponsors" ON sponsors FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write team_members" ON team_members FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write projects" ON projects FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write robots" ON robots FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write site_settings" ON site_settings FOR ALL USING (auth.role() = 'authenticated');
