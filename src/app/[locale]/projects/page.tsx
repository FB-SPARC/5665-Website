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
  return {
    title: `${t("title")} — SPARC 5665`,
    description:
      locale === "tr"
        ? "SPARC 5665 FRC Takımının projelerini keşfedin."
        : "Explore the projects built by SPARC 5665 FRC Robotics Team.",
  };
}

function ProjectCard({
  project,
  locale,
}: {
  project: Project;
  locale: string;
}) {
  const title = locale === "tr" ? project.title_tr : project.title_en;
  const desc =
    locale === "tr" ? project.description_tr : project.description_en;
  const truncated = desc
    ? desc.slice(0, 120) + (desc.length > 120 ? "…" : "")
    : "";

  return (
    <Link href={`/projects/${project.slug}`} className="group block h-full">
      <article
        className="rounded-2xl overflow-hidden flex flex-col h-full transition-transform duration-300 group-hover:-translate-y-1"
        style={{
          backgroundColor: "#111827",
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
            Read More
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
      style={{ backgroundColor: "#0A0F1E", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section
        className="relative flex items-end pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
        style={{ minHeight: "35vh" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(0,51,153,0.3) 0%, transparent 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto w-full">
          <AnimateOnScroll>
            <div
              className="w-16 h-1 rounded-full mb-6"
              style={{ backgroundColor: "#FFCD00" }}
            />
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none">
              {t("title")}
            </h1>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {allProjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {allProjects.map((project, i) => (
              <AnimateOnScroll key={project.id} delay={i * 0.06}>
                <ProjectCard project={project} locale={locale} />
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
              Projects coming soon.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
