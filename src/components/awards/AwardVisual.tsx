"use client";
/* eslint-disable @next/next/no-img-element */
import { awardBannerLabel, type ImageAward, type TrophyReference } from "@/lib/award-images";
import TrophyImage from "./TrophyImage";
import "./visual.css";

export default function AwardVisual({ award, reference, manual = false, large = false }: {
  award: ImageAward; reference?: TrophyReference | null; manual?: boolean; large?: boolean;
}) {
  const banner = !manual && awardBannerLabel(award);
  if (!banner) return <TrophyImage key={reference?.image ?? "empty"} reference={reference} large={large} />;
  const query = new URLSearchParams({ title: banner, event: award.event_en, year: String(award.year) });
  return <div className={`ad-award-image ${large ? "ad-award-image-large" : ""}`}>
    <img src={`/api/awards/banner?${query}`} alt={`${banner}, ${award.year}, ${award.event_en}`} width="180" height="300" />
  </div>;
}
