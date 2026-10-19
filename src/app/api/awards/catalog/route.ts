import { createClient } from "@/lib/supabase-server";
import { fetchAwardCatalog } from "@/lib/award-catalog";
import { catalogFamily } from "@/lib/award-catalog-family";

export async function GET() {
  return Response.json(await fetchAwardCatalog());
}

/** An authenticated refresh updates the database resolver for future creations. */
export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const result = await fetchAwardCatalog();
  // Never overwrite a verified catalog with an emergency fallback.
  if (result.source === "saved") return Response.json({ ...result, message: "Provider unavailable. Existing catalog preserved." });
  const updated_at = new Date().toISOString();
  const rows = result.catalog.flatMap((reference) => {
    const match = catalogFamily(reference.title);
    return match ? [{ id: reference.id, ...match, title: reference.title, image_url: reference.image,
      source_url: reference.sourceUrl, is_active: true, updated_at }] : [];
  });
  const { error } = await supabase.from("award_image_catalog").upsert(rows, { onConflict: "id" });
  if (error) return Response.json({ error: "Could not save trophy catalog. Check that the award images migration is applied." }, { status: 500 });
  return Response.json({ ...result, updated: rows.length });
}
