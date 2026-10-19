import sharp from "sharp";

/** Trim supplier photo margins; arbitrary URLs and redirects are never fetched. */
export async function GET(request: Request) {
  const src = new URL(request.url).searchParams.get("src");
  if (!src || src.length > 600 || !src.startsWith("https://cdn.shopify.com/s/files/1/0651/1653/6996/")) {
    return new Response("Invalid image", { status: 400 });
  }
  try {
    const response = await fetch(src, { redirect: "error", signal: AbortSignal.timeout(8000), next: { revalidate: 86400 } });
    if (!response.ok || Number(response.headers.get("content-length")) > 10 * 1024 * 1024 || !response.body) throw new Error("Invalid image response");
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 10 * 1024 * 1024) { await reader.cancel(); throw new Error("Image too large"); }
      chunks.push(value);
    }
    const png = await sharp(Buffer.concat(chunks), { limitInputPixels: 30_000_000 })
      .trim({ background: "#fff", threshold: 18 }).resize({ width: 320, withoutEnlargement: true }).png().toBuffer();
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" } });
  } catch { return new Response("Image unavailable", { status: 502 }); }
}
