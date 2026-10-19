export interface TrophyReference {
  id: string;
  title: string;
  tags: string[];
  image: string;
  localImage?: string;
  sourceUrl: string;
}

export interface ImageAward {
  id?: string;
  title_en: string;
  event_en: string;
  year: number;
  image_override_url?: string | null;
  auto_image_url?: string | null;
  auto_image_source_url?: string | null;
}

/** Manual uploads and URLs outrank every automatic or bundled reference. */
export function selectAwardReference(award: ImageAward, catalog: TrophyReference[]): TrophyReference | null {
  if (award.image_override_url) return {
    id: `override-${award.id ?? "preview"}`, title: "Award image", image: award.image_override_url, tags: [], sourceUrl: "",
  };
  if (award.auto_image_url) {
    const saved = catalog.find((item) => item.image === award.auto_image_url);
    return { id: saved?.id ?? `auto-${award.id}`, title: saved?.title ?? award.title_en,
      image: award.auto_image_url, localImage: saved?.localImage, tags: saved?.tags ?? [], sourceUrl: award.auto_image_source_url ?? "" };
  }
  return resolveAwardImage(award, catalog)?.reference ?? null;
}

export function normalizeAwardName(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i").replace(/[’‘]/g, "'")
    .replace(/chairman'?s/g, "impact").replace(/sponsored by.*|in honor of.*/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
}

/** Digital banner labels; the renderer adds the award's own event and year. */
export function awardBannerLabel(award: ImageAward): string | null {
  const name = normalizeAwardName(award.title_en);
  if (/impact/.test(name)) return /finalist/.test(name) ? "FIRST Impact Award Finalist" : /chairman/i.test(award.title_en) ? "Chairman’s Award" : "FIRST Impact Award";
  if (/woodie flowers/.test(name)) return "Woodie Flowers Finalist";
  if (/^(regional |district |championship |division )?(winner|winners)$/.test(name)) return "Winner";
  return null;
}

/** Product families describe trophy shapes, not an exact historical engraving. */
export function resolveAwardImage(award: ImageAward, catalog: TrophyReference[]) {
  const title = normalizeAwardName(award.title_en);
  const event = normalizeAwardName(award.event_en);
  const level = /district championship/.test(event) ? "district championship" :
    /division|einstein|championship/.test(event) ? "division" :
    /district/.test(event) ? "district events" : "regional events";
  const knownJudged = /engineering|sustainability|judges|gracious professionalism|imagery|rookie|entrepreneurship|safety|quality|creativity|innovation|control|autonomous|leadership|dean s list|team spirit|industrial design/;
  let productName: string | null = null;
  if (/impact/.test(title) && !/finalist/.test(title)) {
    productName = level === "division" ? "championship first impact award" :
      level === "regional events" ? "first impact award regional" :
      level === "district events" ? "first impact award district events" : "first impact award district championship";
  } else if (/woodie flowers/.test(title)) {
    productName = "international first impact award and woodie flowers finalist";
  } else if (/engineering inspiration/.test(title) && level === "division") {
    productName = "division engineering inspiration award";
  } else if (/^(regional |district |championship |division )?(winner|winners|finalist|finalists)$/.test(title)) {
    productName = /winner/.test(title) ? (level === "division" ? "division winner trophy" : `winner alliance ${level}`) :
      level === "division" ? "division finalist trophy" : `judged trophy ${level}`;
  } else if (/impact.*finalist/.test(title) || knownJudged.test(title)) {
    productName = level === "division" ? "judged trophy division level" : `judged trophy ${level}`;
  }
  if (!productName) return null;
  const candidates = catalog.filter((item) => {
    const normalized = normalizeAwardName(item.title);
    // Exact family matching deliberately excludes medals, pins, and unrelated trophies.
    return normalized.replace(/\b\d{4}\b/g, "").trim() === productName;
  });
  const exactYear = candidates.find((item) => item.title.includes(String(award.year)));
  const timeless = candidates.find((item) => !/\b20\d{2}\b/.test(item.title));
  const reference = exactYear ?? timeless;
  return reference ? { reference, kind: exactYear ? "season" as const : "family" as const } : null;
}
