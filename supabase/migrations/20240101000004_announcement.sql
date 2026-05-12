INSERT INTO site_settings (key, value_en, value_tr) VALUES
  ('announcement_enabled', 'false', 'false'),
  ('announcement_text', '', ''),
  ('sponsor_cta_enabled', 'true', 'true')
ON CONFLICT (key) DO NOTHING;
