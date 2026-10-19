import assert from "node:assert/strict";
import { test } from "node:test";

const sponsors = await import("../src/lib/sponsors.ts");

test("legacy tiers and migrated tiers resolve to the two sponsor categories", () => {
  assert.equal(typeof sponsors.normalizeSponsorTier, "function");
  for (const [tier, expected] of [
    ["featured", "main"],
    ["title", "supporting"],
    ["gold", "supporting"],
    ["silver", "supporting"],
    ["bronze", "supporting"],
    ["main", "main"],
    ["supporting", "supporting"],
  ]) {
    assert.equal(sponsors.normalizeSponsorTier(tier), expected, tier);
  }
});
