/**
 * Uploads all downloaded SPARC Weekly PDFs to Supabase Storage,
 * then updates each weeklies row with the new URL.
 *
 * Usage:
 *   node scripts/upload-weeklies.mjs <admin-email> <admin-password>
 */

import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

const SUPABASE_URL = "https://tswyqvpbbbtflmybhqfj.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRzd3lxdnBiYmJ0ZmxteWJocWZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNDc3NDEsImV4cCI6MjA5MzkyMzc0MX0.jiFlckGds8SMZYPkQpCcCDdW9B7xzuTV3sKcXxjZkm4";
const PDF_DIR = "/Users/nuh/Desktop/sparc-weeklies";
const BUCKET = "media";
const FOLDER = "weeklies";

const [, , email, password] = process.argv;
if (!email || !password) {
  console.error("Usage: node scripts/upload-weeklies.mjs <email> <password>");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function main() {
  // Sign in
  process.stdout.write("Signing in… ");
  const { error: authErr } = await supabase.auth.signInWithPassword({ email, password });
  if (authErr) { console.error("Auth failed:", authErr.message); process.exit(1); }
  console.log("OK");

  // Fetch all weeklies rows
  const { data: rows, error: fetchErr } = await supabase
    .from("weeklies")
    .select("id, title_en, pdf_url")
    .order("display_order");
  if (fetchErr) { console.error("Fetch failed:", fetchErr.message); process.exit(1); }

  console.log(`Found ${rows.length} rows in DB.\n`);

  for (const row of rows) {
    // Derive local filename from the current pdf_url
    const oldUrl = row.pdf_url ?? "";
    const filename = oldUrl.split("/").pop();
    if (!filename) { console.log(`⚠  ${row.title_en}: no URL, skipping`); continue; }

    const localPath = path.join(PDF_DIR, filename);
    if (!fs.existsSync(localPath)) {
      console.log(`⚠  ${row.title_en}: file not found (${filename}), skipping`);
      continue;
    }

    const storagePath = `${FOLDER}/${filename}`;
    process.stdout.write(`↑  Uploading ${filename}… `);

    const fileBuffer = fs.readFileSync(localPath);
    const { error: uploadErr } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, fileBuffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadErr) {
      console.log(`FAILED — ${uploadErr.message}`);
      continue;
    }

    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(storagePath);

    const { error: updateErr } = await supabase
      .from("weeklies")
      .update({ pdf_url: publicUrl })
      .eq("id", row.id);

    if (updateErr) {
      console.log(`uploaded but DB update failed — ${updateErr.message}`);
    } else {
      console.log(`done`);
    }
  }

  console.log("\n✓ All done.");
}

main();
