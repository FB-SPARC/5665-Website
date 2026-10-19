import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { awardBannerSvg } from "@/lib/award-banner";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const title = params.get("title") ?? "";
  const event = params.get("event") ?? "";
  const year = params.get("year") ?? "";
  if (!title || title.length > 45 || !event || event.length > 55 || !/^\d{4}$/.test(year)) {
    return new Response("Invalid banner details", { status: 400 });
  }
  const logoFile = await readFile(path.join(process.cwd(), "public/demo/awards/frc-logo.png"));
  const logo = `data:image/png;base64,${logoFile.toString("base64")}`;
  const png = await sharp(Buffer.from(awardBannerSvg(title, event, year, logo))).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: {
    "Content-Type": "image/png",
    "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    "X-Content-Type-Options": "nosniff",
  } });
}
