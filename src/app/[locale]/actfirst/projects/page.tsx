import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { Empty, PosterTitle, ProjectCard } from "@/components/actfirst/ui";
import { AF_BASE, CATEGORIES, type Category, getActFirstProjects, tr } from "@/lib/actfirst";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { title: tr(locale, "Projects", "Projeler") };
}

export default async function Page({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { type } = await searchParams;
  const all = await getActFirstProjects();
  const lang = locale === "tr" ? "tr" : "en";
  // Only offer tabs for types that have entries.
  const present = (Object.keys(CATEGORIES) as Category[]).filter((c) =>
    all.some((p) => (p.category ?? "project") === c),
  );
  const active = present.includes(type as Category) ? (type as Category) : null;
  const items = active ? all.filter((p) => (p.category ?? "project") === active) : all;

  const tab = (href: string, label: string, on: boolean) => (
    <Link key={href} href={href} className={`af-navlink ${on ? "is-active" : ""}`}>
      {label}
    </Link>
  );

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-16">
      <div className="mb-10">
        <PosterTitle as="h1">{tr(locale, "Projects & More", "Projeler ve Fazlası")}</PosterTitle>
      </div>
      {present.length > 1 && (
        <nav className="mb-8 flex flex-wrap gap-1" aria-label={tr(locale, "Filter by type", "Türe göre filtrele")}>
          {tab(`${AF_BASE}/projects`, tr(locale, "All", "Tümü"), !active)}
          {present.map((c) => tab(`${AF_BASE}/projects?type=${c}`, CATEGORIES[c][lang], active === c))}
        </nav>
      )}
      {items.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <AnimateOnScroll key={p.id} delay={Math.min(i * 0.05, 0.3)}>
              <ProjectCard p={p} locale={locale} i={i} />
            </AnimateOnScroll>
          ))}
        </div>
      ) : (
        <Empty>{tr(locale, "Projects coming soon.", "Projeler yakında.")}</Empty>
      )}
    </section>
  );
}
