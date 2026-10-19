"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import type { AwardPhoto } from "@/types";
import { DemoIcon as Icon } from "./Icons";

export default function PhotoViewer({ photos, locale, awardName }: { photos: AwardPhoto[]; locale: string; awardName: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const tr = locale === "tr";
  const caption = (photo: AwardPhoto) => (tr ? photo.caption_tr || photo.caption_en : photo.caption_en || photo.caption_tr) || awardName;
  useEffect(() => {
    if (index !== null) dialog.current?.showModal();
    else dialog.current?.close();
  }, [index]);
  const current = index !== null ? photos[index] : null;
  return <>
    <div className="ad-gallery-grid">{photos.map((photo, i) => <figure key={photo.id} className={i === 0 ? "ad-gallery-cover" : ""}>
      <button onClick={() => setIndex(i)} aria-label={`${tr ? "Fotoğrafı büyüt" : "Enlarge photo"}: ${caption(photo)}`}><img src={photo.image_url} alt={caption(photo)} width="1400" height="980" loading={i === 0 ? "eager" : "lazy"} /><span className="ad-enlarge"><Icon name="camera" size={16} />{tr ? "Fotoğrafı aç" : "View full photo"}</span></button>
      {(photo.caption_en || photo.caption_tr) && <figcaption>{caption(photo)}</figcaption>}
    </figure>)}</div>
    <dialog ref={dialog} className="ad-lightbox" aria-label={tr ? "Ödül fotoğrafları" : "Award photo viewer"} onCancel={() => setIndex(null)} onClose={() => setIndex(null)} onClick={(e) => { if (e.target === dialog.current) setIndex(null); }} onKeyDown={(e) => {
      if (index === null || !photos.length) return;
      if (e.key === "ArrowRight") { e.preventDefault(); setIndex((index + 1) % photos.length); }
      if (e.key === "ArrowLeft") { e.preventDefault(); setIndex((index + photos.length - 1) % photos.length); }
    }}>
      {current && <><div className="ad-lightbox-top"><span>{index! + 1} / {photos.length}</span><button onClick={() => setIndex(null)} aria-label={tr ? "Kapat" : "Close photo viewer"} autoFocus><Icon name="close" /></button></div><img src={current.image_url} alt={caption(current)} /><div className="ad-lightbox-bottom"><button onClick={() => setIndex((index! + photos.length - 1) % photos.length)} aria-label={tr ? "Önceki fotoğraf" : "Previous photo"}><Icon name="back" /></button><p>{caption(current)}</p><button onClick={() => setIndex((index! + 1) % photos.length)} aria-label={tr ? "Sonraki fotoğraf" : "Next photo"}><Icon name="arrow" /></button></div></>}
    </dialog>
  </>;
}
