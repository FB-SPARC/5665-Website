import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import type { Project } from "@/types";
import type { Metadata } from "next";

async function getProjects() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  return (data ?? []) as Project[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "projects" });
  const title = `${t("title")} — SPARC 5665`;
  const description =
    locale === "tr"
      ? "SPARC 5665 FRC Takımının projelerini keşfedin."
      : "Explore the projects built by SPARC 5665 FRC Robotics Team.";
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
  };
}

function stripMarkdown(md: string): string {
  return md
    .replace(/^#{1,6}\s+/gm, "") // headings
    .replace(/\*\*(.+?)\*\*/g, "$1") // bold
    .replace(/\*(.+?)\*/g, "$1") // italic
    .replace(/~~(.+?)~~/g, "$1") // strikethrough
    .replace(/`{1,3}[^`]*`{1,3}/g, "") // inline code / fenced
    .replace(/!\[.*?\]\(.*?\)/g, "") // images
    .replace(/\[(.+?)\]\(.*?\)/g, "$1") // links
    .replace(/^[-*+]\s+/gm, "") // bullets
    .replace(/^\d+\.\s+/gm, "") // numbered lists
    .replace(/^>\s+/gm, "") // blockquotes
    .replace(/---+/g, "") // hr
    .replace(/\n{2,}/g, " ") // collapse blank lines
    .trim();
}

function ProjectCard({
  project,
  locale,
  readMoreLabel,
}: {
  project: Project;
  locale: string;
  readMoreLabel: string;
}) {
  const title = locale === "tr" ? project.title_tr : project.title_en;
  const desc =
    locale === "tr" ? project.description_tr : project.description_en;
  const plain = desc ? stripMarkdown(desc) : "";
  const truncated = plain
    ? plain.slice(0, 120) + (plain.length > 120 ? "…" : "")
    : "";

  return (
    <Link href={`/projects/${project.slug}`} className="group block h-full">
      <article
        className="rounded-2xl overflow-hidden flex flex-col h-full transition-transform duration-300 group-hover:-translate-y-1"
        style={{
          backgroundColor: "#1b2d4a",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Cover */}
        <div className="relative w-full aspect-video overflow-hidden">
          {project.cover_image_url ? (
            <Image
              src={project.cover_image_url}
              alt={title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #FFCD00 0%, #003399 100%)",
              }}
            >
              <span className="text-4xl font-extrabold text-white opacity-30 select-none">
                5665
              </span>
            </div>
          )}
          {/* Overlay on hover */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ backgroundColor: "rgba(255,205,0,0.08)" }}
          />
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-3 flex-1">
          <h3 className="text-lg font-bold text-white leading-snug">{title}</h3>
          {truncated && (
            <p
              className="text-sm leading-relaxed flex-1"
              style={{ color: "#9CA3AF" }}
            >
              {truncated}
            </p>
          )}
          <span
            className="inline-flex items-center gap-1.5 text-sm font-semibold mt-auto pt-2"
            style={{ color: "#FFCD00" }}
          >
            {readMoreLabel}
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
              className="transition-transform duration-200 group-hover:translate-x-1"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </article>
    </Link>
  );
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "projects" });

  const allProjects = await getProjects();

  return (
    <div
      style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section className="pt-32 pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="display-title text-4xl sm:text-5xl lg:text-6xl font-black leading-none">
            {t("title")}
          </h1>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {allProjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {allProjects.map((project, i) => (
              <AnimateOnScroll key={project.id} delay={i * 0.06}>
                <ProjectCard
                  project={project}
                  locale={locale}
                  readMoreLabel={t("read_more")}
                />
              </AnimateOnScroll>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-4xl"
              style={{ backgroundColor: "rgba(255,205,0,0.1)" }}
            >
              🔧
            </div>
            <p className="text-lg font-medium" style={{ color: "#9CA3AF" }}>
              {t("coming_soon")}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
