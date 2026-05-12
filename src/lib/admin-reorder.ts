import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Swap the display_order of an item with the adjacent item above or below it.
 * Optionally restricted to items in the same group (e.g. same tier, category, year).
 *
 * @param supabase  - Supabase client
 * @param table     - Table name
 * @param items     - Current sorted list of items (must have id + display_order)
 * @param id        - ID of the item to move
 * @param direction - "up" moves earlier in the list, "down" moves later
 * @param groupKey  - Optional function returning the group value for an item.
 *                    When provided, the swap only considers neighbours in the same group.
 */
export async function swapDisplayOrder<T extends { id: string; display_order: number }>(
  supabase: SupabaseClient,
  table: string,
  items: T[],
  id: string,
  direction: "up" | "down",
  groupKey?: (item: T) => string | number,
): Promise<void> {
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) return;

  const current = items[idx];
  const group = groupKey ? groupKey(current) : null;

  // Find the nearest neighbour in the same group
  let neighbourIdx = -1;
  if (direction === "up") {
    for (let i = idx - 1; i >= 0; i--) {
      if (group === null || groupKey!(items[i]) === group) {
        neighbourIdx = i;
        break;
      }
    }
  } else {
    for (let i = idx + 1; i < items.length; i++) {
      if (group === null || groupKey!(items[i]) === group) {
        neighbourIdx = i;
        break;
      }
    }
  }

  if (neighbourIdx === -1) return; // already at the edge

  const neighbour = items[neighbourIdx];

  // If display_order values are equal, nudge them apart first
  const [aOrder, bOrder] =
    current.display_order === neighbour.display_order
      ? [idx, neighbourIdx]
      : [current.display_order, neighbour.display_order];

  await Promise.all([
    supabase.from(table).update({ display_order: bOrder }).eq("id", current.id),
    supabase.from(table).update({ display_order: aOrder }).eq("id", neighbour.id),
  ]);
}
