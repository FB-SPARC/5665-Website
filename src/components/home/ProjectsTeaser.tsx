import Image from "next/image";
import { Link } from "@/i18n/navigation";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import type { Project } from "@/types";

interface Props {
  projects: Project[];
  locale: string;
  viewAllLabel: string;
}

function stripMd(md: string) {
  return md
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/~~(.+?)~~/g, "$1")
    .replace(/`{1,3}[^`]*`{1,3}/g, "")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[(.+?)\]\(.*?\)/g, "$1")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/^>\s+/gm, "")
    .replace(/---+/g, "")
    .replace(/\n{2,}/g, " ")
    .trim();
}

function ProjectCard({
  project,
  locale,
}: {
  project: Project;
  locale: string;
}) {
  const title = locale === "tr" ? project.title_tr : project.title_en;
  const rawDesc =
    locale === "tr" ? project.description_tr : project.description_en;
  const description = rawDesc ? stripMd(rawDesc) : "";

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex flex-col rounded-2xl overflow-hidden panel-card transition-transform duration-200 hover:-translate-y-1 h-full"
      style={{ borderColor: "rgba(255,205,0,0.18)" }}
    >
      <div className="relative w-full shrink-0" style={{ aspectRatio: "16/9" }}>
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
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #003399, #121f3a)" }}
          >
            <span className="text-4xl font-black text-white opacity-20 select-none">
              SPARC
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5">
        <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
          {title}
        </h3>
        <p
          className="text-sm leading-relaxed line-clamp-3 flex-1"
          style={{ color: "#9CA3AF", minHeight: "3.75rem" }}
        >
          {description || ""}
        </p>
        <span
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider transition-colors duration-200"
          style={{ color: "#FFCD00" }}
        >
          {locale === "tr" ? "Devamini Oku" : "Read More"}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-200 group-hover:translate-x-1"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

export default function ProjectsTeaser({
  projects,
  locale,
  viewAllLabel,
}: Props) {
  return (
    <section className="w-full py-24 px-4 section-dark section-shell">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-baseline justify-between mb-12 flex-wrap gap-4">
          <h2 className="display-title text-xl font-black text-white">
            {locale === "tr" ? "Projelerimiz" : "Our Projects"}
          </h2>
          <Link
            href="/projects"
            className="text-sm font-semibold transition-colors hover:text-white"
            style={{ color: "#9CA3AF" }}
          >
            {viewAllLabel} →
          </Link>
        </div>

        {projects.length === 0 ? (
          <AnimateOnScroll>
            <p className="text-center py-12" style={{ color: "#9CA3AF" }}>
              No projects to display yet.
            </p>
          </AnimateOnScroll>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {projects.map((project, i) => (
              <AnimateOnScroll
                key={project.id}
                delay={Math.min(i * 0.08, 0.4)}
                direction="up"
                className="h-full"
              >
                <ProjectCard project={project} locale={locale} />
              </AnimateOnScroll>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
