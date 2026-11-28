import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase-public";

const BASE = "https://sparc5665.com";
const LOCALES = ["en", "tr"] as const;

type Freq = MetadataRoute.Sitemap[number]["changeFrequency"];

function staticUrls(path: string, priority: number, freq: Freq): MetadataRoute.Sitemap {
  return LOCALES.map((locale) => ({
    url: `${BASE}/${locale}${path}`,
    lastModified: new Date(),
    changeFrequency: freq,
    priority,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient();

  const [{ data: projects }, { data: robots }] = await Promise.all([
    supabase.from("projects").select("slug, created_at").eq("is_active", true),
    supabase.from("robots").select("slug, created_at").eq("is_active", true),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    ...staticUrls("", 1.0, "weekly"),
    ...staticUrls("/about", 0.8, "monthly"),
    ...staticUrls("/team", 0.8, "monthly"),
    ...staticUrls("/projects", 0.8, "monthly"),
    ...staticUrls("/robots", 0.8, "monthly"),
    ...staticUrls("/awards", 0.8, "monthly"),
    ...staticUrls("/sponsors", 0.7, "monthly"),
    ...staticUrls("/resources", 0.7, "monthly"),
    ...staticUrls("/weekly", 0.7, "weekly"),
    ...staticUrls("/magazines", 0.7, "monthly"),
    ...staticUrls("/books", 0.7, "monthly"),
    ...staticUrls("/manuals", 0.7, "monthly"),
    ...staticUrls("/contact", 0.6, "yearly"),
    ...staticUrls("/actfirst", 0.8, "monthly"),
    ...staticUrls("/actfirst/projects", 0.7, "monthly"),
  ];

  const projectPages: MetadataRoute.Sitemap = (projects ?? []).flatMap((p) =>
    LOCALES.map((locale) => ({
      url: `${BASE}/${locale}/projects/${p.slug}`,
      lastModified: new Date(p.created_at),
      changeFrequency: "monthly" as Freq,
      priority: 0.7,
    })),
  );

  const robotPages: MetadataRoute.Sitemap = (robots ?? []).flatMap((r) =>
    LOCALES.map((locale) => ({
      url: `${BASE}/${locale}/robots/${r.slug}`,
      lastModified: new Date(),
      changeFrequency: "yearly" as Freq,
      priority: 0.6,
    })),
  );

  return [...staticPages, ...projectPages, ...robotPages];
}
