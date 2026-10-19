import Link from "next/link";
import AwardVisual from "./AwardVisual";
import { awardReference } from "@/lib/award-reference";
import type { Award } from "@/types";
import "./awards.css";

export default function AwardCard({ award, locale }: { award: Award; locale: string }) {
  const tr = locale === "tr";
  const title = tr ? award.title_tr || award.title_en : award.title_en;
  const event = tr ? award.event_tr || award.event_en : award.event_en;
  const category = tr ? award.category_tr : award.category_en;
  return <Link href={`/${locale}/awards/${award.id}`} className={`aw-card ${award.golden_border ? "aw-card-gold" : ""}`} aria-label={`${title} — ${event}, ${award.year}`}>
    <div className="aw-card-text"><h3>{title}</h3><p>{event}</p>{category && <span className="aw-category">{category}</span>}</div>
    <AwardVisual award={award} reference={awardReference(award)} manual={Boolean(award.image_override_url)} />
  </Link>;
}
