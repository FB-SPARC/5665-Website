-- Add optional link field to programs (mirrors resources.href)
alter table programs
  add column if not exists href text;
