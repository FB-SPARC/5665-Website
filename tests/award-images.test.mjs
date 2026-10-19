import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { resolveAwardImage, normalizeAwardName, selectAwardReference } from "../src/lib/award-images.ts";

const catalog = JSON.parse(await readFile(new URL("../src/data/award-demo-catalog.json", import.meta.url)));
const awards = JSON.parse(await readFile(new URL("../src/data/award-demo-awards.json", import.meta.url)));
const input = (title_en, event_en = "Bosphorus Regional", year = 2026) => ({ title_en, event_en, year });

test("every existing award, including the 2015 archive, finds a trophy reference", () => {
  for (const award of awards) assert.ok(resolveAwardImage(award, catalog), award.title_en);
});
test("new awards work without a gallery, image field, or sponsor-specific mapping", () => {
  assert.equal(resolveAwardImage(input("Engineering Inspiration Award sponsored by A New Sponsor"), catalog).reference.title, "Judged Trophy - Regional Events");
  assert.equal(resolveAwardImage(input("Engineering Inspiration Award", "Archimedes Division"), catalog).reference.title, "Division Engineering Inspiration Award");
});
test("old Chairman's Award aliases resolve to Impact, and finalists never use a winner trophy", () => {
  assert.equal(normalizeAwardName("Chairman’s Award sponsored by Example"), "impact award");
  assert.equal(resolveAwardImage(input("Chairman’s Award", "New York City Regional", 2018), catalog).reference.title, "FIRST® Impact Award - Regional");
  assert.equal(resolveAwardImage(input("FIRST Impact Award Finalist", "Einstein Field", 2023), catalog).reference.title, "Judged Trophy - Division Level");
});
test("district championships are not mistaken for world divisions", () => {
  assert.equal(resolveAwardImage(input("Judges' Award", "Michigan District Championship"), catalog).reference.title, "Judged Trophy - District Championship");
});
test("exact-season references win without leaking into historic awards", () => {
  const base = resolveAwardImage(input("Judges' Award"), catalog).reference;
  const seasonal = { ...base, id: "season-2026", title: "2026 Judged Trophy - Regional Events" };
  assert.equal(resolveAwardImage(input("Judges' Award"), [...catalog, seasonal]).kind, "season");
  assert.equal(resolveAwardImage(input("Judges' Award", "Bosphorus Regional", 2015), [...catalog, seasonal]).reference.id, base.id);
});
test("unknown award types and unavailable catalogs allow manual fallback", () => {
  assert.equal(resolveAwardImage(input("A Future Award We Cannot Verify"), catalog), null);
  assert.equal(resolveAwardImage(input("Judges' Award"), []), null);
});

test("persisted manual overrides win over automatic images and preserve their URL", () => {
  const award = { ...input("Judges' Award"), image_override_url: "https://example.org/manual.png", auto_image_url: catalog[0].image };
  assert.equal(selectAwardReference(award, catalog).image, award.image_override_url);
  assert.equal(selectAwardReference({ ...award, image_override_url: null }, catalog).localImage, catalog[0].localImage);
  assert.ok(selectAwardReference(input("Judges' Award"), catalog));
  assert.equal(selectAwardReference(input("Unknown Future Award"), catalog), null);
});
