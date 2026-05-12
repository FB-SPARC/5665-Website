create table weeklies (
  id            uuid primary key default gen_random_uuid(),
  title_en      text not null,
  title_tr      text not null,
  week_date     date not null,
  pdf_url       text,
  display_order int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz default now()
);

alter table weeklies enable row level security;
create policy "Public read" on weeklies for select using (true);
create policy "Auth write"  on weeklies for all    using (auth.role() = 'authenticated');
