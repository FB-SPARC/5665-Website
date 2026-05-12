import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * After a drag-and-drop reorder, write sequential display_order values
 * (0, 1, 2 …) for an ordered list of items back to the database.
 */
export async function saveOrder<T extends { id: string }>(
  supabase: SupabaseClient,
  table: string,
  ordered: T[],
): Promise<void> {
  await Promise.all(
    ordered.map((item, idx) =>
      supabase.from(table).update({ display_order: idx }).eq("id", item.id),
    ),
  );
}
