-- Add slug to robots; default existing rows to their year as string
alter table robots add column if not exists slug text;
update robots set slug = year::text where slug is null;
alter table robots alter column slug set not null;
alter table robots add constraint robots_slug_key unique (slug);
