-- One table, four sections: weekly / magazines / books / manuals.
alter table weeklies add column if not exists kind text not null default 'weekly';
create index if not exists weeklies_kind_idx on weeklies (kind);
