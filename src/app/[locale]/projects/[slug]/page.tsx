import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Project } from "@/types";
import type { Metadata } from "next";

async function getProjectBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();
  return data as Project | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) return { title: "Project — SPARC 5665" };

  const title = locale === "tr" ? project.title_tr : project.title_en;
  const desc =
    locale === "tr" ? project.description_tr : project.description_en;

  return {
    title: `${title} — SPARC 5665`,
    description: desc ? desc.slice(0, 160) : undefined,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "projects" });

  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const title = locale === "tr" ? project.title_tr : project.title_en;
  const description =
    locale === "tr" ? project.description_tr : project.description_en;

  return (
    <div
      style={{ backgroundColor: "#0A0F1E", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero image or gradient */}
      <div className="relative w-full pt-16" style={{ minHeight: "55vh" }}>
        {project.cover_image_url ? (
          <>
            <Image
              src={project.cover_image_url}
              alt={title}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(10,15,30,0.3) 0%, rgba(10,15,30,0.85) 70%, #0A0F1E 100%)",
              }}
            />
          </>
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(135deg, #003399 0%, #0A0F1E 60%)",
            }}
          />
        )}

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <AnimateOnScroll>
            <div
              className="w-12 h-1 rounded-full mb-5"
              style={{ backgroundColor: "#FFCD00" }}
            />
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              {title}
            </h1>
          </AnimateOnScroll>
        </div>
      </div>

      {/* Content */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <AnimateOnScroll>
          <div
            className="rounded-2xl p-8 sm:p-10"
            style={{
              backgroundColor: "#111827",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            {description ? (
              <div
                className="text-base leading-8 space-y-4"
                style={{ color: "#9CA3AF" }}
              >
                {description
                  .split("\n")
                  .filter(Boolean)
                  .map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
              </div>
            ) : (
              <p style={{ color: "#9CA3AF" }}>No description available.</p>
            )}
          </div>
        </AnimateOnScroll>

        {/* Back link */}
        <AnimateOnScroll delay={0.15}>
          <div className="mt-10">
            <a
              href={`/${locale}/projects`}
              className="inline-flex items-center gap-2 text-sm font-semibold transition-colors duration-200"
              style={{ color: "#FFCD00" }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              {t("title")}
            </a>
          </div>
        </AnimateOnScroll>
      </section>
    </div>
  );
}
