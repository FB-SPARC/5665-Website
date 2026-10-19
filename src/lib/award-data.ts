import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import type { Award, AwardPhoto } from "@/types";

export async function getPublicAward(id: string): Promise<Award | null> {
  "use cache";
  cacheLife("hours");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const { data, error } = await createPublicClient().from("awards").select("*").eq("id", id).eq("is_active", true).maybeSingle();
  if (error) throw new Error("Could not load award");
  return data as Award | null;
}

export async function getPublicAwardPhotos(id: string): Promise<AwardPhoto[]> {
  "use cache";
  cacheLife("hours");
  const { data, error } = await createPublicClient().from("award_photos").select("*")
    .eq("award_id", id).eq("is_published", true)
    .order("is_cover", { ascending: false }).order("display_order").order("created_at");
  // Old deployments still render cards and empty galleries before the additive migration.
  if (error && ["42P01", "PGRST205"].includes(error.code)) return [];
  if (error) throw new Error("Could not load award photos");
  return (data ?? []) as AwardPhoto[];
}
