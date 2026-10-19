"use client";
/* Catalog photos can change hosts independently of the main site's image optimizer. */
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import type { TrophyReference } from "@/lib/award-images";
import { DemoIcon } from "./Icons";

export default function TrophyImage({ reference, large = false }: { reference?: TrophyReference | null; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const src = reference?.localImage ?? (reference?.image.startsWith("https://cdn.shopify.com/s/files/1/0651/1653/6996/")
    ? `/api/awards/image?src=${encodeURIComponent(reference.image)}` : reference?.image);
  return <div className={`ad-trophy ${large ? "ad-trophy-large" : ""}`}>
    {reference && !failed ? <img src={src} alt={reference.title} width="120" height="150" loading="lazy" onError={() => setFailed(true)} /> : <DemoIcon name="trophy" size={large ? 60 : 36} />}
  </div>;
}
