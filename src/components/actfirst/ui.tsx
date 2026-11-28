import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ComponentPropsWithoutRef } from "react";
import { Link } from "@/i18n/navigation";
import { AF, AF_BASE, CATEGORIES } from "@/lib/actfirst";
import type { Project } from "@/types";

const mdComponents = {
  a: ({ href, children, ...props }: ComponentPropsWithoutRef<"a">) =>
    href && !/^javascript:/i.test(href.trim()) ? (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
    ) : (
      <span>{children}</span>
    ),
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="af-prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

/** "EXPLANATION / #ACTFIRST" headline, right-aligned like the posts. */
export function PosterTitle({ children, as: Tag = "h2" }: { children: string; as?: "h1" | "h2" }) {
  return (
    <Tag className="af-display text-right text-[var(--af-forest)] text-6xl sm:text-7xl">
      {children}
      <span className="block af-hash">#ACTFIRST</span>
    </Tag>
  );
}

export function Poster({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="af-poster h-full">
      <div className="px-5 pt-6 pb-4">
        <PosterTitle>{title}</PosterTitle>
      </div>
      <div className="mx-4 mb-4 flex-1 border border-[var(--af-forest)] p-4">{children}</div>
      <div className="af-poster-strip">
        <span>@actfirstofficial</span>
        <Image src="/actfirst/logo-wide.png" alt="" width={72} height={22} className="mx-auto h-[22px] w-auto mix-blend-multiply" />
        <span className="text-right">@fbsparc5665</span>
      </div>
    </article>
  );
}

export function SectionHead({ title, href, more }: { title: string; href?: string; more?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4 border-b-[1.5px] border-[var(--af-forest)] pb-3">
      <h2 className="af-display text-5xl sm:text-6xl text-[var(--af-forest)]">{title}</h2>
      {href && more && (
        <Link href={href} className="af-link text-sm shrink-0">
          {more} →
        </Link>
      )}
    </div>
  );
}

export function plain(md: string | null, max = 130) {
  if (!md) return "";
  const t = md
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[(.+?)\]\(.*?\)/g, "$1")
    .replace(/[#*_~`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return t.length > max ? t.slice(0, max) + "…" : t;
}

// Cover placeholders cycle through the post-grid colours.
const TILE = [AF.orange, AF.navy, AF.forest, AF.blue];
const BADGE = { project: AF.forest, book: AF.navy, video: AF.red, poster: AF.orange, education: AF.blue, other: AF.muted };

export function ProjectCard({ p, locale, i }: { p: Project; locale: string; i: number }) {
  const title = locale === "tr" ? p.title_tr : p.title_en;
  return (
    <Link href={`${AF_BASE}/projects/${p.slug}`} className="group block h-full">
      <article className="af-poster h-full transition-transform duration-200 group-hover:-translate-y-1">
        <div className="relative aspect-[4/3] border-b-[1.5px] border-[var(--af-forest)]" style={{ background: TILE[i % TILE.length] }}>
          {p.cover_image_url ? (
            <Image src={p.cover_image_url} alt={title} fill className="object-cover" sizes="(max-width:640px) 100vw, 33vw" />
          ) : (
            <span className="af-display absolute inset-0 grid place-items-center text-5xl text-white/80">#ACTFIRST</span>
          )}
        </div>
        <div className="p-5">
          <span className="inline-block mb-3 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-white" style={{ background: BADGE[p.category ?? "project"] }}>
            {CATEGORIES[p.category ?? "project"].one[locale === "tr" ? "tr" : "en"]}
          </span>
          <h3 className="af-display text-4xl text-[var(--af-forest)]">{title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--af-muted)]">
            {plain(locale === "tr" ? p.description_tr : p.description_en)}
          </p>
        </div>
      </article>
    </Link>
  );
}

export function Empty({ children }: { children: string }) {
  return (
    <p className="af-poster py-16 text-center text-[var(--af-muted)]">{children}</p>
  );
}
