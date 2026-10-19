# Award photos demo

Open `/en/demo/awards` (or `/tr/demo/awards`). The demo preserves the current awards page and adds a framed award image to the right of each card's existing text. The full card is clickable, with no separate “View award” action. Award names wrap in full. The location row stays aligned across one- and two-line titles. The admin preview is `/demo-admin/awards/en`.

The demo is isolated from Supabase writes. Browser storage holds new awards, manually overridden images, uploaded team photos, captions, order, and covers. Admin can create an award and get an automatic image, refresh the catalog, select another catalog image, upload an override, and manage each award's separate team gallery. Unknown award types require an override rather than an unrelated image. Browser storage limits apply; these are demonstration uploads, not production storage.

## Automatic images and migration

`src/lib/award-images.ts` resolves trophy families from English award names and event levels, ignores sponsor suffixes, and recognizes the former Chairman’s Award name. All 25 existing awards resolve, including the 2015 records. A verified season match takes priority over a shared family reference; a family photo does not claim exact historic engraving.

Impact, Chairman’s, Woodie Flowers, and Winner awards prefer digital banner illustrations. `/api/demo/award-banner` returns a real PNG containing the award's title, year, and event, with the official FRC logo. These are illustrations based on the supplier's artwork, not photographs of the team's physical banners. Uploaded image overrides take priority over banners and trophy references. The public catalog refresh has a saved fallback and retains locally trimmed PNGs for known references.

`supabase/migrations/20240101000022_award_images_and_galleries.sql` is additive and was **applied to the connected database on 2026-10-19**, after the pending sponsor categories migration (`20240101000021`). It includes:

- A source-attributed trophy catalog, automatic image fields, and a separate manual override field.
- An insert/update trigger so both manual and TBA-created awards resolve their image automatically.
- A backfill for existing awards and a refresh trigger when catalog references change. Overrides are preserved.
- An `award_photos` table, bilingual captions, ordering, published state, one cover per award, an atomic cover RPC, and a dedicated image storage bucket.
- Public reads of published photos for active awards; authenticated management follows the site's existing admin authorization model.

## Production rollout

The real localized `/awards` and homepage cards now use the approved design, with the image on the right and the full card linking to `/[locale]/awards/[id]`. No demo bar or controls appear there. The protected `/admin/awards` keeps its existing tables, TBA importer, sorting and streak controls, with an Images & photos editor for persistent uploads, manual URLs, bilingual captions, order, covers and publication.

Both pending migrations were applied using `supabase db push --linked`. Remote verification confirmed all 25 existing public awards retained their original fields and received automatic image references, all 15 trophy catalog entries are publicly readable, the empty gallery table is accessible, and sponsor tiers now use `main` and `supporting`. Galleries remain empty until uploaded. Demo browser photos are not copied to production.

`image_override_url` always wins. Otherwise banner-capable awards get a PNG with current title/year/event and other awards use `auto_image_url`, with bundled local PNGs for known source images. `POST /api/awards/catalog` is authenticated and persists verified provider updates; the database trigger refreshes automatic references without touching manual overrides. Provider failures preserve the saved catalog. `GET /api/awards/catalog` is read-only. New provider photos pass through a restricted supplier-only PNG margin trimmer.

Use the existing admin **Publish Changes** action after editing, which invalidates public page caches. Photo publication follows the existing cached publishing workflow. Superseded successful manual-override files remain in storage; failed uploads are cleaned up. Public storage URLs are public media, including unpublished items, while gallery listings respect publication and active awards.

## Asset provenance and color

- Trophy photographs and the flat banner reference: [FIRST Awards Store](https://frb.firstinspiresawards.com/). Exact product URLs and original images are in `src/data/award-demo-catalog.json`. The local PNGs only trim the source's white outer margins; no image generation or background synthesis was used.
- FRC reverse PNG logo: [official FIRST logo library](https://www.firstinspires.org/brand/logos-guidelines), `firstroboticscompetition-logo-all-formats.zip`, `FIRSTRobotics_IconVert_RGB_reverse.png`.
- Banner background: **#005CA5**, sampled from the flat blue area of the FIRST Awards Store's `80.png` banner reference. This is a match to that supplier artwork, not a claimed specification for dyed fabric. FIRST’s broader brand guide lists **#0066B3**; the two should not be conflated.
- Archive photos: [Arkas News](https://arkasnews.com/arkas-line-sponsors-impact-award-finalist-winner-sparc/), [DHA](https://www.dha.com.tr/teknoloji/sparc-5665-robotik-takimi-houstonda-tekrardan-turkiyeyi-temsil-edecek-2393915), and [Uşak Haber / Fenerbahçe](https://usakhabergazetesi.com.tr/fenerbahce-dogus-sparctan-robotik-yarismada-cifte-basari). Source links also appear in the example galleries.

## Verification

Run `npm test`, `npm run build`, `npx tsc --noEmit`, and ESLint over the award components, routes, and image modules. The repeatable SQL tests use the development-only PGlite dependency and make no remote writes. The SQL migration was also executed against an isolated PGlite PostgreSQL instance with Supabase auth/storage stubs. Checks covered all 25 historic awards, new authenticated creation, aliases, catalog refresh, override preservation, exact-season priority, cover switching, cross-award rejection, public visibility, anonymous write rejection, and safe reapplication. On 2026-10-19, all 13 tests, the production build, and TypeScript checks passed before rollout. ESLint reported existing effect-state errors in the awards and sponsors admin clients, also reproduced against `origin/main`.
