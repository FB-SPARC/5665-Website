/**
 * Uploads all downloaded SPARC Weekly PDFs to Supabase Storage,
 * then updates each weeklies row with the new URL.
 *
 * Usage:
 *   node scripts/upload-weeklies.mjs <admin-email> <admin-password> <service-role-key>
 *
 * The service-role key is required to bypass storage RLS.
 * Find it in Supabase Dashboard → Settings → API → service_role.
 */

import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

const SUPABASE_URL = "https://auyrotwxoqqkldiwnpbm.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF1eXJvdHd4b3Fxa2xkaXducGJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2NTE2MjksImV4cCI6MjA5NTIyNzYyOX0.HWtYdEP7tnEV4y6OoETCPRaLHdwpIr-QC9h5lJhLdfE";
const PDF_DIR = "/Users/nuh/Desktop/sparc-weeklies";
const BUCKET = "media";
const FOLDER = "weeklies";

const [, , email, password, serviceRoleKey] = process.argv;
if (!email || !password || !serviceRoleKey) {
  console.error(
    "Usage: node scripts/upload-weeklies.mjs <email> <password> <service-role-key>",
  );
  process.exit(1);
}

const SEED = [
  {
    title_en: "SPARC Weekly — Edition 18",
    title_tr: "SPARC Haftalık — 18. Sayı",
    week_date: "2025-02-10",
    filename: "Spare-Weekly-Edition-18.pdf",
    display_order: 0,
  },
  {
    title_en: "SPARC Weekly — Edition 17",
    title_tr: "SPARC Haftalık — 17. Sayı",
    week_date: "2025-02-03",
    filename: "Sparc-Weekly-17.pdf",
    display_order: 1,
  },
  {
    title_en: "SPARC Weekly — Edition 16",
    title_tr: "SPARC Haftalık — 16. Sayı",
    week_date: "2025-01-27",
    filename: "Sparc-Weekly-Edition-16.pdf",
    display_order: 2,
  },
  {
    title_en: "SPARC Weekly — Edition 15",
    title_tr: "SPARC Haftalık — 15. Sayı",
    week_date: "2025-01-20",
    filename: "Spare-Weekly-Edition-15.pdf.pdf",
    display_order: 3,
  },
  {
    title_en: "SPARC Weekly — Edition 14",
    title_tr: "SPARC Haftalık — 14. Sayı",
    week_date: "2025-01-13",
    filename: "Sparc-Weekly-14-1.pdf-1.pdf",
    display_order: 4,
  },
  {
    title_en: "SPARC Weekly — Edition 13",
    title_tr: "SPARC Haftalık — 13. Sayı",
    week_date: "2024-12-23",
    filename: "Spare-Weekly-Edition-13.pdf",
    display_order: 5,
  },
  {
    title_en: "SPARC Weekly — Edition 12",
    title_tr: "SPARC Haftalık — 12. Sayı",
    week_date: "2024-12-16",
    filename: "Spare-Weekly-Edition-12.pdf.pdf",
    display_order: 6,
  },
  {
    title_en: "SPARC Weekly — Edition 11",
    title_tr: "SPARC Haftalık — 11. Sayı",
    week_date: "2024-12-09",
    filename: "Spare-Weekly-Edition-11.pdf",
    display_order: 7,
  },
  {
    title_en: "SPARC Weekly — Edition 10",
    title_tr: "SPARC Haftalık — 10. Sayı",
    week_date: "2024-12-02",
    filename: "Spare-Weekly-Edition-10.pdf",
    display_order: 8,
  },
  {
    title_en: "SPARC Weekly — Edition 8",
    title_tr: "SPARC Haftalık — 8. Sayı",
    week_date: "2024-11-25",
    filename: "SPARC-WEEKLY-8.pdf",
    display_order: 9,
  },
  {
    title_en: "SPARC Weekly — Edition 7",
    title_tr: "SPARC Haftalık — 7. Sayı",
    week_date: "2024-11-18",
    filename: "SPARC-Weekly-7.pdf",
    display_order: 10,
  },
  {
    title_en: "SPARC Weekly — Edition 6",
    title_tr: "SPARC Haftalık — 6. Sayı",
    week_date: "2024-11-11",
    filename: "SPARC-Weekly-6.pdf",
    display_order: 11,
  },
  {
    title_en: "SPARC Weekly — Edition 5",
    title_tr: "SPARC Haftalık — 5. Sayı",
    week_date: "2024-11-04",
    filename: "SPARC-Weekly-5.pdf",
    display_order: 12,
  },
  {
    title_en: "SPARC Newsletter — No. 4",
    title_tr: "SPARC Bülteni — 4. Sayı",
    week_date: "2024-10-28",
    filename: "Newsletter-4.pdf",
    display_order: 13,
  },
  {
    title_en: "SPARC Newsletter — No. 3",
    title_tr: "SPARC Bülteni — 3. Sayı",
    week_date: "2024-10-21",
    filename: "Newsletter-3-3.pdf",
    display_order: 14,
  },
  {
    title_en: "SPARC Newsletter — No. 2",
    title_tr: "SPARC Bülteni — 2. Sayı",
    week_date: "2024-10-14",
    filename: "newsletter-2.pdf",
    display_order: 15,
  },
  {
    title_en: "SPARC Newsletter — No. 1",
    title_tr: "SPARC Bülteni — 1. Sayı",
    week_date: "2024-10-07",
    filename: "SPARC-Newsletter.pdf",
    display_order: 16,
  },
];

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
// Service-role client bypasses RLS for storage uploads
const supabaseAdmin = createClient(SUPABASE_URL, serviceRoleKey);

async function main() {
  // Sign in
  process.stdout.write("Signing in… ");
  const { error: authErr } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (authErr) {
    console.error("Auth failed:", authErr.message);
    process.exit(1);
  }
  console.log("OK");

  // Fetch all weeklies rows
  let { data: rows, error: fetchErr } = await supabase
    .from("weeklies")
    .select("id, title_en, pdf_url")
    .order("display_order");
  if (fetchErr) {
    console.error("Fetch failed:", fetchErr.message);
    process.exit(1);
  }

  // If table is empty, seed it first
  if (rows.length === 0) {
    console.log("Table is empty — seeding rows…");
    const { error: seedErr } = await supabase
      .from("weeklies")
      .insert(
        SEED.map(({ filename, ...rest }) => ({ ...rest, is_active: true })),
      );
    if (seedErr) {
      console.error("Seed failed:", seedErr.message);
      process.exit(1);
    }
    // Re-fetch after seeding
    ({ data: rows, error: fetchErr } = await supabase
      .from("weeklies")
      .select("id, title_en, pdf_url")
      .order("display_order"));
    if (fetchErr) {
      console.error("Fetch failed:", fetchErr.message);
      process.exit(1);
    }
    console.log(`Seeded ${rows.length} rows.\n`);
  } else {
    console.log(`Found ${rows.length} rows in DB.\n`);
  }

  // Build filename lookup by title
  const filenameByTitle = Object.fromEntries(
    SEED.map((s) => [s.title_en, s.filename]),
  );

  for (const row of rows) {
    // Prefer seed filename lookup; fall back to deriving from existing pdf_url
    const filename =
      filenameByTitle[row.title_en] ??
      (row.pdf_url ? row.pdf_url.split("/").pop() : null);
    if (!filename) {
      console.log(`⚠  ${row.title_en}: no filename, skipping`);
      continue;
    }

    const localPath = path.join(PDF_DIR, filename);
    if (!fs.existsSync(localPath)) {
      console.log(`⚠  ${row.title_en}: file not found (${filename}), skipping`);
      continue;
    }

    const storagePath = `${FOLDER}/${filename}`;
    process.stdout.write(`↑  Uploading ${filename}… `);

    const fileBuffer = fs.readFileSync(localPath);
    const { error: uploadErr } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(storagePath, fileBuffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadErr) {
      console.log(`FAILED — ${uploadErr.message}`);
      continue;
    }

    const {
      data: { publicUrl },
    } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(storagePath);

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
