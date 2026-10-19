import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import AwardVisual from "@/components/awards/AwardVisual";
import PhotoViewer from "@/components/awards/PhotoViewer";
import { DemoIcon as Icon } from "@/components/awards/Icons";
import { awardReference } from "@/lib/award-reference";
import { getPublicAward, getPublicAwardPhotos } from "@/lib/award-data";
import "@/components/awards/awards.css";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, locale } = await params;
  const award = await getPublicAward(id);
  if (!award) return { title: "Award — SPARC 5665", robots: { index: false } };
  const title = `${locale === "tr" ? award.title_tr || award.title_en : award.title_en} (${award.year}) — SPARC 5665`;
  return { title, description: `${award.event_en} · SPARC 5665` };
}

export default async function AwardPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const award = await getPublicAward(id);
  if (!award) notFound();
  const photos = await getPublicAwardPhotos(id);
  const tr = locale === "tr";
  const title = tr ? award.title_tr || award.title_en : award.title_en;
  const base = `/${locale}/awards`;
  return <div className="awards-public"><div className="award-content ad-public">
    <Link className="ad-back" href={base}><Icon name="back" />{tr ? "Tüm ödüller" : "All awards"}</Link>
    <header className="ad-gallery-heading"><AwardVisual award={award} reference={awardReference(award)} manual={Boolean(award.image_override_url)} large /><div><p className="ad-event">{award.year}<span> / </span>{tr ? award.event_tr || award.event_en : award.event_en}</p><h1>{title}</h1><p>{tr ? "Ödülün arkasındaki takım. O anın içinden fotoğraflar." : "The team behind the award. The moments that made it ours."}</p></div></header>
    <div className="ad-gallery-title"><h2>{tr ? "Birlikte yaşadığımız anlar" : "Our moments together"}</h2><span><Icon name="camera" size={17} />{photos.length} {tr ? "fotoğraf" : photos.length === 1 ? "photo" : "photos"}</span></div>
    {photos.length ? <PhotoViewer photos={photos} locale={locale} awardName={title} /> : <div className="ad-empty"><Icon name="camera" size={42} /><h2>{tr ? "Fotoğraflar yakında burada" : "A place for the memories"}</h2><p>{tr ? "Bu ödülün fotoğrafları henüz eklenmedi. Takım arşivimiz büyüdükçe burada paylaşacağız." : "We haven’t added team photos for this award yet. They’ll appear here as our archive grows."}</p><Link className="ad-button" href={base}>{tr ? "Diğer ödülleri keşfet" : "Explore more awards"}<Icon name="arrow" size={16} /></Link></div>}
  </div></div>;
}
