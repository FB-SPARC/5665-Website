create table about_values (
  id            uuid primary key default gen_random_uuid(),
  label_en      text not null,
  label_tr      text not null,
  icon          text not null default '✅',
  display_order int  not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz default now()
);

alter table about_values enable row level security;
create policy "Public read"  on about_values for select using (true);
create policy "Auth manage"  on about_values for all    using (auth.role() = 'authenticated');

insert into about_values (label_en, label_tr, icon, display_order) values
  ('Trust',          'Güven',      '🤝', 1),
  ('Unity',          'Birlik',     '🤲', 2),
  ('Collaboration',  'İş Birliği', '💡', 3),
  ('Curiosity',      'Merak',      '🔍', 4),
  ('Responsibility', 'Sorumluluk', '✅', 5),
  ('Teamwork',       'Takım Ruhu', '⚽', 6);
