CREATE TABLE IF NOT EXISTS programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_tr text NOT NULL,
  description_en text,
  description_tr text,
  icon text NOT NULL DEFAULT '🚀',
  is_active boolean NOT NULL DEFAULT true,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read programs" ON programs FOR SELECT USING (true);
CREATE POLICY "Auth write programs" ON programs FOR ALL USING (auth.role() = 'authenticated');

INSERT INTO programs (name_en, name_tr, description_en, description_tr, icon, display_order) VALUES
  ('NASA ACCP', 'NASA ACCP', 'Accepted into NASA''s Artemis Companion Community Program, connecting us with space exploration missions.', 'NASA Artemis Companion Community Program''a kabul edildik; uzay keşif misyonlarıyla bağlantı kuruyoruz.', '🚀', 1),
  ('ActFIRST', 'ActFIRST', 'A community initiative expanding FIRST Robotics access to underserved regions across Turkey.', 'Türkiye genelinde dezavantajlı bölgelerde FIRST Robotics erişimini genişleten bir topluluk girişimi.', '⚡', 2),
  ('Iğdır STEM Center', 'Iğdır STEM Merkezi', 'Establishing a STEM education center in Iğdır, bringing robotics and science to eastern Turkey.', 'Iğdır''da bir STEM eğitim merkezi kurarak robotik ve bilimi doğu Türkiye''ye taşıyoruz.', '🔬', 3),
  ('PayaSTEM', 'PayaSTEM', 'Partnership program delivering STEM workshops to rural communities and villages.', 'Kırsal topluluklara ve köylere STEM atölyeleri sunan ortaklık programı.', '🌱', 4),
  ('Carbon Compass', 'Carbon Pusula', 'Environmental sustainability project tracking and reducing our carbon footprint as a team.', 'Takım olarak karbon ayak izimizi takip eden ve azaltan çevre sürdürülebilirlik projesi.', '🌍', 5),
  ('CAMPUS@FIRST', 'CAMPUS@FIRST', 'University campus outreach connecting college students with FRC mentorship opportunities.', 'Üniversite kampüsü erişimi; üniversite öğrencilerini FRC mentorluk fırsatlarıyla buluşturuyor.', '🏫', 6)
ON CONFLICT DO NOTHING;

-- Additional site_settings for fully editable content
INSERT INTO site_settings (key, value_en, value_tr) VALUES
  ('sponsor_cta_title', 'Become a Sponsor', 'Sponsor Olun'),
  ('sponsor_cta_body', 'Help us inspire the next generation of engineers and scientists. Your support directly funds robot parts, competition fees, and our community outreach programs.', 'Gelecek nesil mühendislere ve bilim insanlarına ilham vermemize yardım edin. Desteğiniz doğrudan robot parçalarını, yarışma ücretlerini ve topluluk etkinliklerimizi finanse eder.'),
  ('about_founded', '2015', '2015'),
  ('about_member_count', '94', '94'),
  ('about_award_count', '26', '26'),
  ('about_robot_count', '19', '19'),
  ('about_graduate_count', '100+', '100+'),
  ('hero_image_url', 'https://sparc5665.com/wp-content/uploads/2025/02/9021A39C-2367-47A0-99DC-0DFEEFEB4430.jpg', 'https://sparc5665.com/wp-content/uploads/2025/02/9021A39C-2367-47A0-99DC-0DFEEFEB4430.jpg')
ON CONFLICT (key) DO NOTHING;
