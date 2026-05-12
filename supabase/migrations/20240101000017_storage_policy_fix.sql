-- Replace the overly broad public SELECT policy on storage.objects.
-- Public bucket files remain accessible via direct URL (Supabase handles that
-- at the CDN layer, not via RLS). The SELECT policy only controls who can
-- *list* objects via the API — restrict that to authenticated users only.

drop policy if exists "Public read media" on storage.objects;

create policy "Auth list media" on storage.objects
  for select using (
    bucket_id = 'media' and auth.role() = 'authenticated'
  );
