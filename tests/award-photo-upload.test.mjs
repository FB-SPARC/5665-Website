import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";
const source = await readFile(new URL("../src/lib/award-photo-upload.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { awardImageExtension, awardOverrideUrl, awardPhotoError } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
test("award image uploads accept only supported MIME types within the storage limit", () => {
  assert.equal(awardImageExtension({ type: "image/png", size: 10485760 }), "png");
  assert.equal(awardImageExtension({ type: "image/jpeg", size: 1 }), "jpg");
  assert.equal(awardImageExtension({ type: "image/webp", size: 1 }), "webp");
  for (const file of [{ type: "image/svg+xml", size: 10 }, { type: "image/png", size: 10485761 }, { type: "image/png", size: 0 }]) assert.throws(() => awardImageExtension(file));
});
test("manual override supports automatic fallback and requires a credential-free HTTPS URL", () => {
  assert.equal(awardOverrideUrl("  "), null);
  assert.equal(awardOverrideUrl(" https://example.com/image.png "), "https://example.com/image.png");
  for (const value of ["http://example.com/a.png", "javascript:alert(1)", "data:image/png,a", "https://user:secret@example.com/a.png", "invalid"]) assert.throws(() => awardOverrideUrl(value));
});
test("missing award photo schema explains the required migration", () => {
  assert.match(awardPhotoError({ message: "Could not find public.award_photos in the schema cache" }), /Apply database migration 20240101000022/);
  assert.equal(awardPhotoError({ message: "Permission denied" }), "Permission denied");
});
