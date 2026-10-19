"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAwardDemo, type DemoPhoto } from "./DemoProvider";
import AwardVisual from "./AwardVisual";
import DemoBar from "./DemoBar";
import { DemoIcon } from "./Icons";

function PhotoViewer({ photos }: { photos: DemoPhoto[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (index !== null) dialog.current?.showModal();
    else dialog.current?.close();
  }, [index]);
  const current = index !== null ? photos[index] : null;
  return <>
    <div className="ad-gallery-grid">{photos.map((photo, i) => <figure key={photo.id} className={i === 0 ? "ad-gallery-cover" : ""}>
      <button onClick={() => setIndex(i)} aria-label={`Enlarge photo: ${photo.caption}`}><img src={photo.url} alt={photo.caption} width="1400" height="980" loading={i === 0 ? "eager" : "lazy"} /><span className="ad-enlarge"><DemoIcon name="camera" size={16} /> View full photo</span></button>
      <figcaption>{photo.caption}{photo.sourceUrl && <a href={photo.sourceUrl} target="_blank" rel="noreferrer">{photo.sourceName} ↗</a>}</figcaption>
    </figure>)}</div>
    <dialog ref={dialog} className="ad-lightbox" aria-label="Award photo viewer" onCancel={() => setIndex(null)} onClose={() => setIndex(null)} onClick={(e) => { if (e.target === dialog.current) setIndex(null); }} onKeyDown={(e) => {
      if (index === null) return;
      if (e.key === "ArrowRight") setIndex((index + 1) % photos.length);
      if (e.key === "ArrowLeft") setIndex((index + photos.length - 1) % photos.length);
    }}>
      {current && <><div className="ad-lightbox-top"><span>{index! + 1} / {photos.length}</span><button onClick={() => setIndex(null)} aria-label="Close photo viewer" autoFocus><DemoIcon name="close" /></button></div><img src={current.url} alt={current.caption} /><div className="ad-lightbox-bottom"><button onClick={() => setIndex((index! + photos.length - 1) % photos.length)} aria-label="Previous photo"><DemoIcon name="back" /></button><p>{current.caption}</p><button onClick={() => setIndex((index! + 1) % photos.length)} aria-label="Next photo"><DemoIcon name="arrow" /></button></div></>}
    </dialog>
  </>;
}
export default function AwardDemoGallery({ locale, id }: { locale: string; id: string }) {
  const { awards, state, trophyFor } = useAwardDemo();
  const award = awards.find((item) => item.id === id);
  const tr = locale === "tr";
  const base = `/${locale}/demo/awards`;
  if (!award) return <><DemoBar locale={locale} /><div className="award-content ad-public"><h1>{tr ? "Ödül bulunamadı" : "Award not found"}</h1><p>This demo award may belong to another browser or have been reset.</p><Link className="ad-back" href={base}><DemoIcon name="back" />{tr ? "Tüm ödüller" : "All awards"}</Link></div></>;
  const photos = state.photos[id] ?? [];
  const cover = state.covers[id];
  const sorted = [...photos].sort((a, b) => Number(b.id === cover) - Number(a.id === cover));
  return <><DemoBar locale={locale} /><div className="award-content ad-public">
    <Link className="ad-back" href={base}><DemoIcon name="back" /> {tr ? "Tüm ödüller" : "All awards"}</Link>
    <header className="ad-gallery-heading"><AwardVisual award={award} reference={trophyFor(award)?.reference} manual={Boolean(state.customImages[id] || state.overrides[id])} large /><div><p className="ad-event">{award.year} <span> / </span> {tr ? award.event_tr : award.event_en}</p><h1>{tr ? award.title_tr || award.title_en : award.title_en}</h1><p>{tr ? "Ödülün arkasındaki takım. O anın içinden fotoğraflar." : "The team behind the award. The moments that made it ours."}</p></div></header>
    <div className="ad-gallery-title"><h2>{tr ? "Birlikte yaşadığımız anlar" : "Our moments together"}</h2><span><DemoIcon name="camera" size={17} /> {photos.length} {tr ? "fotoğraf" : photos.length === 1 ? "photo" : "photos"}</span></div>
    {photos.length ? <PhotoViewer photos={sorted} /> : <div className="ad-empty"><DemoIcon name="camera" size={42} /><h2>{tr ? "Fotoğraflar yakında burada" : "A place for the memories"}</h2><p>{tr ? "Bu ödülün fotoğrafları henüz eklenmedi. Takım arşivimiz büyüdükçe burada paylaşacağız." : "We haven’t added team photos for this award yet. They’ll appear here as our archive grows."}</p><Link className="ad-button" href={base}>{tr ? "Diğer ödülleri keşfet" : "Explore more awards"}<DemoIcon name="arrow" size={16} /></Link></div>}
  </div></>;
}
