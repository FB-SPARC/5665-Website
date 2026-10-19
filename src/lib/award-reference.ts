import catalog from "@/data/award-image-catalog.json";
import { selectAwardReference, type ImageAward } from "./award-images";

/** Persisted overrides always win; legacy records work before migration, too. */
export function awardReference(award: ImageAward) {
  return selectAwardReference(award, catalog);
}
