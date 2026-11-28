-- ActFIRST sub-site (/actfirst). Its entries get their own table with the
-- shape of `projects` (so the existing admin editor works on both) plus a
-- type (project / book / video / other) and a link (PDF, YouTube, website).
-- Page text lives in `site_settings` under actfirst_* keys.
CREATE TABLE IF NOT EXISTS actfirst_projects (LIKE projects INCLUDING ALL);
ALTER TABLE actfirst_projects
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'project'
    CHECK (category IN ('project', 'book', 'video', 'poster', 'education', 'other')),
  ADD COLUMN IF NOT EXISTS link_url text;

ALTER TABLE actfirst_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read actfirst_projects" ON actfirst_projects FOR SELECT USING (true);
CREATE POLICY "Auth write actfirst_projects" ON actfirst_projects FOR ALL USING (auth.role() = 'authenticated');

INSERT INTO site_settings (key, value_en, value_tr) VALUES
  ('actfirst_tagline', 'Small Actions, United Impact!', 'Küçük Adımlar, Birleşik Etki!'),
  ('actfirst_intro', 'With our ambassadors, we turn awareness into action.', 'Elçilerimizle farkındalığı eyleme dönüştürüyoruz.'),
  ('actfirst_explanation',
   'ActFIRST is a global movement designed to turn inspiration into action. We provide ambassadors with monthly missions aligned with international awareness days, encouraging them to create local impact projects and share their outcomes. By connecting individual actions into a global network, we amplify the message that STEM and FIRST values can drive real change.',
   'ActFIRST, ilhamı eyleme dönüştürmek için tasarlanmış küresel bir harekettir. Elçilerimize uluslararası farkındalık günleriyle uyumlu aylık görevler veriyor, yerel etki projeleri oluşturmalarını ve sonuçlarını paylaşmalarını teşvik ediyoruz. Bireysel eylemleri küresel bir ağda birleştirerek STEM ve FIRST değerlerinin gerçek bir değişim yaratabileceği mesajını güçlendiriyoruz.'),
  ('actfirst_vision',
   'Our vision is a future where communities do not only identify challenges but actively take action to address them. ActFIRST strives to empower young people and organizations to transform awareness into impact — turning ideas into tangible solutions. We imagine a world where STEM is not just a tool for solving problems, but a force for building inclusive, sustainable, and lasting change.',
   'Vizyonumuz, toplulukların yalnızca sorunları tespit etmediği, aynı zamanda onları çözmek için aktif olarak harekete geçtiği bir gelecektir. ActFIRST, gençleri ve kurumları farkındalığı etkiye dönüştürmeleri için güçlendirmeyi amaçlar. STEM''in yalnızca problem çözme aracı değil, kapsayıcı, sürdürülebilir ve kalıcı değişim inşa eden bir güç olduğu bir dünya hayal ediyoruz.'),
  ('actfirst_mission',
   E'Our mission is to build a culture of continuous action within the FIRST community, making STEM outreach inclusive, accessible, and sustainable. We align with the FIRST Core Values:\n\n- **Discovery:** We explore global challenges and learn new ways to solve them every month.\n- **Innovation:** We create creative, practical solutions for our themes.\n- **Impact:** We measure and celebrate real-world change in our communities.\n- **Inclusion:** We ensure everyone can take part, regardless of background.\n- **Teamwork:** We collaborate across teams, countries, and generations.\n- **Fun:** We believe that making a difference can be exciting and rewarding.',
   E'Misyonumuz, FIRST topluluğu içinde sürekli eylem kültürü oluşturmak ve STEM erişimini kapsayıcı, ulaşılabilir ve sürdürülebilir kılmaktır. FIRST Temel Değerleri ile uyumluyuz:\n\n- **Keşif:** Her ay küresel sorunları keşfediyor ve yeni çözüm yolları öğreniyoruz.\n- **Yenilik:** Temalarımız için yaratıcı ve pratik çözümler üretiyoruz.\n- **Etki:** Topluluklarımızdaki gerçek değişimi ölçüyor ve kutluyoruz.\n- **Kapsayıcılık:** Herkesin, geçmişi ne olursa olsun, katılabilmesini sağlıyoruz.\n- **Takım Çalışması:** Takımlar, ülkeler ve nesiller arasında iş birliği yapıyoruz.\n- **Eğlence:** Fark yaratmanın heyecanlı ve ödüllendirici olabileceğine inanıyoruz.'),
  ('actfirst_ambassador',
   E'1. **Sign up.** Fill in the ambassador sign-up form and join the ActFIRST network.\n2. **Join our Google Classroom.** Monthly tasks are uploaded to Google Classroom — that''s where you get each mission.\n3. **Plan a local action.** Turn the task into a small project for your team, school or community.\n4. **Take action.** Do it, and capture photos, videos and what changed.\n5. **Post it on Google Classroom.** Upload your completed task to Google Classroom.\n6. **Share it.** Also post your outcome with #ActFIRST and tag @actfirstofficial.',
   E'1. **Kaydol.** Elçi kayıt formunu doldur ve ActFIRST ağına katıl.\n2. **Google Classroom''a katıl.** Aylık görevler Google Classroom''a yüklenir; her görevi oradan alırsın.\n3. **Yerel bir eylem planla.** Görevi takımın, okulun veya topluluğun için küçük bir projeye dönüştür.\n4. **Harekete geç.** Uygula; fotoğraf, video ve yarattığın değişimi kaydet.\n5. **Google Classroom''da paylaş.** Tamamladığın görevi Google Classroom''a yükle.\n6. **Duyur.** Sonucunu #ActFIRST ile de paylaş ve @actfirstofficial hesabını etiketle.'),
  ('actfirst_join_url', 'https://docs.google.com/forms/d/e/1FAIpQLSd3zWYXtvC8-1Bp2bbuHfdhVXI3jBsfZhR1rXTS1jamhZsERQ/viewform', 'https://docs.google.com/forms/d/e/1FAIpQLSd3zWYXtvC8-1Bp2bbuHfdhVXI3jBsfZhR1rXTS1jamhZsERQ/viewform'),
  ('actfirst_instagram_url', 'https://www.instagram.com/actfirstofficial', 'https://www.instagram.com/actfirstofficial')
ON CONFLICT (key) DO NOTHING;
