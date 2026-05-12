-- Resources (admin-editable cards shown on /resources)
CREATE TABLE IF NOT EXISTS resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label_en text NOT NULL,
  label_tr text NOT NULL,
  desc_en text,
  desc_tr text,
  href text,
  category text NOT NULL CHECK (category IN ('technical', 'media', 'external')),
  icon text NOT NULL DEFAULT '🔗',
  display_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE resources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read resources" ON resources FOR SELECT USING (true);
CREATE POLICY "Auth write resources" ON resources FOR ALL USING (auth.role() = 'authenticated');

-- Seed with the initial static cards
INSERT INTO resources (label_en, label_tr, desc_en, desc_tr, href, category, icon, display_order) VALUES
  ('GitHub', 'GitHub', 'All our software — robot code, vision systems, and web projects.', 'Tüm yazılımlarımız — robot kodu, görüntü işleme ve web projeleri.', 'https://github.com/frc5665', 'technical', '🐙', 0),
  ('CAD Files', 'CAD Dosyaları', 'Robot designs and mechanical drawings shared via Onshape.', 'Onshape üzerinden paylaşılan robot tasarımları ve mekanik çizimler.', null, 'technical', '📐', 1),
  ('Documentation', 'Dökümanlar', 'Wiring diagrams, field setup guides, and engineering notebooks.', 'Kablolama şemaları, saha kurulum kılavuzları ve mühendislik defterleri.', null, 'technical', '📄', 2),
  ('Photo Library', 'Fotoğraf Arşivi', 'High-resolution team and competition photos.', 'Yüksek çözünürlüklü takım ve yarışma fotoğrafları.', null, 'media', '📷', 0),
  ('Logo Package', 'Logo Paketi', 'Official SPARC 5665 logos in PNG, SVG, and vector formats.', 'Resmi SPARC 5665 logoları PNG, SVG ve vektör formatlarında.', null, 'media', '🎨', 1),
  ('Press Kit', 'Basın Kiti', 'Team overview, bios, and media materials for press use.', 'Basın kullanımı için takım özeti, biyografiler ve medya materyalleri.', null, 'media', '📰', 2),
  ('FIRST Robotics', 'FIRST Robotics', 'Official FIRST website — rules, events, and competition info.', 'Resmi FIRST web sitesi — kurallar, etkinlikler ve yarışma bilgileri.', 'https://www.firstinspires.org', 'external', '⭐', 0),
  ('The Blue Alliance', 'The Blue Alliance', 'Match results, rankings, and stats for Team 5665.', 'Takım 5665 için maç sonuçları, sıralamalar ve istatistikler.', 'https://www.thebluealliance.com/team/5665', 'external', '🔵', 1),
  ('FRC Team Wiki', 'FRC Takım Wiki', 'Community-maintained FRC knowledge base.', 'Topluluk tarafından hazırlanan FRC bilgi tabanı.', 'https://www.firstwiki.net', 'external', '🔍', 2);
