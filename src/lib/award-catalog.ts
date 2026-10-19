import fallback from "@/data/award-image-catalog.json";
import type { TrophyReference } from "./award-images";
import { catalogFamily } from "./award-catalog-family";

export async function fetchAwardCatalog(): Promise<{ catalog: TrophyReference[]; source: "live" | "saved" }> {
  try {
    const response = await fetch("https://frb.firstinspiresawards.com/products.json?limit=250", {
      next: { revalidate: 86400 }, signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Catalog unavailable");
    const json = await response.json();
    if (!Array.isArray(json.products)) throw new Error("Invalid catalog");
    const catalog: TrophyReference[] = json.products.flatMap((product: {
      id: number; title: string; handle: string; images?: { src: string }[];
    }) => {
      if (typeof product.title !== "string" || !catalogFamily(product.title) || !product.images?.[0]?.src || typeof product.handle !== "string") return [];
      try {
        const image = new URL(product.images[0].src);
        if (!image.href.startsWith("https://cdn.shopify.com/s/files/1/0651/1653/6996/")) return [];
        const saved = fallback.find((item) => item.image === image.href);
        return [{ id: String(product.id), title: product.title, tags: [], image: image.href,
          localImage: saved?.localImage, sourceUrl: `https://frb.firstinspiresawards.com/products/${encodeURIComponent(product.handle)}` }];
      } catch { return []; }
    });
    if (!catalog.length) throw new Error("Empty catalog");
    return { catalog, source: "live" };
  } catch { return { catalog: fallback, source: "saved" }; }
}
