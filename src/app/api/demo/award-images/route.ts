import { NextResponse } from "next/server";
import fallback from "@/data/award-demo-catalog.json";
import type { TrophyReference } from "@/lib/award-images";

// Fixed public provider: no arbitrary user URLs, credentials, or database writes.
export async function GET() {
  try {
    const response = await fetch("https://frb.firstinspiresawards.com/products.json?limit=250", {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "SPARC5665-AwardDemo/1.0" },
    });
    if (!response.ok) throw new Error("Catalog unavailable");
    const json = await response.json();
    if (!Array.isArray(json.products)) throw new Error("Invalid catalog");
    const catalog: TrophyReference[] = json.products.flatMap((p: {
      id: number; title: string; handle: string; tags: string[]; images: { src: string }[];
    }) => {
      if (typeof p.title !== "string" || !/trophy|inspiration award|impact award|woodie flowers finalist/i.test(p.title) ||
        /medallion|pin|plaque/i.test(p.title) || !p.images?.[0]?.src) return [];
      const image = new URL(p.images[0].src);
      if (image.protocol !== "https:" || image.hostname !== "cdn.shopify.com") return [];
      const saved = fallback.find((item) => item.id === String(p.id));
      return [{ id: String(p.id), title: p.title, tags: p.tags ?? [], image: image.href, localImage: saved?.localImage,
        sourceUrl: `https://frb.firstinspiresawards.com/products/${encodeURIComponent(p.handle)}` }];
    });
    if (!catalog.length) throw new Error("Empty catalog");
    return NextResponse.json({ catalog, source: "live" });
  } catch {
    return NextResponse.json({ catalog: fallback, source: "saved", message: "The provider is unavailable. Using saved trophy references." });
  }
}
