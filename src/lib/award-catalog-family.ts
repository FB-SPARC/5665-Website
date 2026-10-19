/** Only known trophy products can enter the automatic catalog. */
export function catalogFamily(title: string): { family: string; season: number | null } | null {
  const season = title.match(/\b(20\d{2})\b/);
  const name = title.toLowerCase().replace(/\b20\d{2}\b/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const families: Record<string, string> = {
    "judged trophy regional events": "judged-regional",
    "judged trophy district events": "judged-district",
    "judged trophy district championship": "judged-district-championship",
    "judged trophy division level": "judged-division",
    "first impact award regional": "impact-regional",
    "first impact award district events": "impact-district",
    "first impact award district championship": "impact-district-championship",
    "championship first impact award": "impact-division",
    "international first impact award and woodie flowers finalist": "woodie-regional",
    "division engineering inspiration award": "engineering-inspiration-division",
    "winner alliance regional events": "winner-regional",
    "winner alliance district events": "winner-district",
    "winner alliance district championship": "winner-district-championship",
    "division winner trophy": "winner-division",
    "division finalist trophy": "finalist-division",
  };
  return families[name] ? { family: families[name], season: season ? Number(season[1]) : null } : null;
}
