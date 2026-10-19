"use client";
/* eslint-disable @next/next/no-img-element */
import { awardBannerLabel, type ImageAward, type TrophyReference } from "@/lib/award-images";
import TrophyImage from "./TrophyImage";
import savedBanners from "@/data/award-demo-banner-paths.json";

export default function AwardVisual({ award, reference, manual = false, large = false }: { award: ImageAward; reference?: TrophyReference | null; manual?: boolean; large?: boolean }) {
  const banner = !manual && awardBannerLabel(award);
  if (!banner) return <TrophyImage reference={reference} large={large} />;
  const query = new URLSearchParams({ title: banner, event: award.event_en, year: String(award.year), v: "2" });
  const saved = award.id ? (savedBanners as Record<string, string>)[award.id] : undefined;
  return <div className={`ad-award-image ${large ? "ad-award-image-large" : ""}`}><img src={saved ?? `/api/demo/award-banner?${query}`} alt={`${banner}, ${award.year}, ${award.event_en} — digital banner illustration`} width="180" height="300" /></div>;
}
