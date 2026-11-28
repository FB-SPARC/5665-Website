import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Markdown, plain, Poster } from "@/components/actfirst/ui";
import { AF_BASE, getActFirstProject, tr, youtubeEmbed } from "@/lib/actfirst";
import { safeExternalHref } from "@/lib/safe-href";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await getActFirstProject(slug);
  if (!p) return {};
  const title = locale === "tr" ? p.title_tr : p.title_en;
  const description = plain(locale === "tr" ? p.description_tr : p.description_en, 160);
  const images = p.cover_image_url ? [p.cover_image_url] : undefined;
  return { title, description, openGraph: { title, description, images } };
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const p = await getActFirstProject(slug);
  if (!p) notFound();
  const title = locale === "tr" ? p.title_tr : p.title_en;
  const body = locale === "tr" ? p.description_tr : p.description_en;
  const video = youtubeEmbed(p.link_url);
  const link = safeExternalHref(p.link_url);
  const linkLabel =
    p.category === "book" ? tr(locale, "Read the book", "Kitabı oku")
    : p.category === "video" ? tr(locale, "Watch the video", "Videoyu izle")
    : p.category === "poster" ? tr(locale, "View the poster", "Afişi gör")
    : tr(locale, "Open link", "Bağlantıyı aç");

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 pt-12">
      <Link href={`${AF_BASE}/projects`} className="af-link text-sm">
        ← {tr(locale, "All projects", "Tüm projeler")}
      </Link>
      {video ? (
        <div className="relative mt-6 aspect-video border-[1.5px] border-[var(--af-forest)] bg-black">
          <iframe
            src={video}
            title={title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : p.cover_image_url && (
        <div className="relative mt-6 aspect-video border-[1.5px] border-[var(--af-forest)] bg-[var(--af-paper-deep)]">
          <Image src={p.cover_image_url} alt={title} fill priority className="object-contain" sizes="(max-width:900px) 100vw, 900px" />
        </div>
      )}
      <div className="mt-6">
        <Poster title={title}>
          {body ? <Markdown>{body}</Markdown> : <p className="text-[var(--af-muted)]">—</p>}
        </Poster>
      </div>
      {link && !video && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="af-btn mt-6">
          {linkLabel} ↗
        </a>
      )}
    </section>
  );
}
