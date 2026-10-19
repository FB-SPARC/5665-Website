export const AWARD_PHOTO_BUCKET = "award-photos";

export function awardImageExtension(file: Pick<File, "type" | "size">): string {
  const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  const extension = extensions[file.type];
  if (!extension) throw new Error("Choose a JPG, PNG, or WebP image.");
  if (file.size === 0 || file.size > 10 * 1024 * 1024) throw new Error("Images must be non-empty and no larger than 10 MB.");
  return extension;
}

export function awardOverrideUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  let url: URL;
  try { url = new URL(trimmed); } catch { throw new Error("Enter a valid HTTPS image URL, or leave it empty for an automatic image."); }
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Award image URLs must use HTTPS and must not contain credentials.");
  return url.href;
}

export function awardPhotoError(error: unknown): string {
  const detail = typeof error === "object" && error && "message" in error ? String(error.message) : String(error);
  if (/award_photos|image_override_url|set_award_cover_photo|schema cache|bucket not found/i.test(detail)) {
    return "Award images and galleries are not available yet. Apply database migration 20240101000022_award_images_and_galleries.sql, then retry. " + detail;
  }
  return detail;
}
