-- The team splits three ways now (mentor / management / student), which the
-- is_mentor boolean cannot express. Backfill from it, then drop it: the
-- current non-mentors are all leadership, so they become 'management'.
alter table team_members add column if not exists member_group text not null default 'student';

update team_members
set member_group = case when is_mentor then 'mentor' else 'management' end;

alter table team_members
  add constraint team_members_member_group_check
  check (member_group in ('mentor', 'management', 'student'));

alter table team_members drop column is_mentor;
