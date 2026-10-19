export type SponsorTier = "main" | "supporting";

export const SPONSOR_TIERS: SponsorTier[] = ["main", "supporting"];

// Cached/public rows can still contain the old tiers during deployment.
export function normalizeSponsorTier(tier: string): SponsorTier {
  return tier === "main" || tier === "featured" ? "main" : "supporting";
}
