# Award images rollout

Approved scope: retain the existing public awards page; place framed PNG award images on the right; make the entire card open a team gallery without a separate View award button. No demo controls on production pages. Preserve the native admin interface.

1. Promote the approved card, banner renderer, source-attributed catalog and gallery to production routes. Resolve existing records before migration with a bundled fallback. Use saved manual overrides ahead of automatic references or banners.
2. Connect the protected admin to Supabase uploads, bilingual captions, order, published state and atomic covers. Preserve manual creation, TBA import, sorting, streak and existing actions. Automatic image previews on creation; SQL trigger covers every insertion path.
3. Finish the additive migration: backfill historic awards, catalog and refresh, override column, galleries, RLS and storage. Do not apply it to the remote database during this task.
4. Verify resolver edge cases, SQL in isolated PostgreSQL, lint, types, build and actual public/admin routes. Review the complete diff, commit locally, report the migration required before using persistence.

Edge cases to verify: unknown award names, historic Chairman’s aliases, season-specific references, manual overrides after refresh, long names, unpublished galleries, unauthenticated writes, cross-award covers, failed uploads and pre-migration rendering.
