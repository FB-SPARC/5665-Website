import { getTranslations } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import Image from "next/image";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ComponentPropsWithoutRef } from "react";

const mdComponents = {
  a: ({ href, children, ...props }: ComponentPropsWithoutRef<"a">) => {
    const safe = href && !/^javascript:/i.test(href.trim());
    if (!safe) return <span>{children}</span>;
    return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>;
  },
};
import type { Robot } from "@/types";
import type { Metadata } from "next";

async function getRobotBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("robots")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  return data as Robot | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const robot = await getRobotBySlug(slug);

  if (!robot) return { title: `Robot — SPARC 5665` };

  const desc = locale === "tr" ? robot.description_tr : robot.description_en;

  const ogTitle = `${robot.name} (${robot.year}) — SPARC 5665`;
  const ogDesc = desc
    ? desc
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/[*_~`>\-#]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 160)
    : `SPARC 5665 ${robot.year} robot: ${robot.name}`;
  const firstImage = robot.images?.[0];
  return {
    title: ogTitle,
    description: ogDesc,
    openGraph: {
      title: ogTitle,
      description: ogDesc,
      ...(firstImage && { images: [{ url: firstImage, width: 1200, height: 630, alt: robot.name }] }),
    },
    twitter: {
      title: ogTitle,
      description: ogDesc,
      ...(firstImage && { images: [firstImage] }),
    },
  };
}

export default async function RobotDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "robots" });

  const robot = await getRobotBySlug(slug);

  if (!robot) notFound();
  const description =
    locale === "tr" ? robot.description_tr : robot.description_en;
  const hasGallery = Array.isArray(robot.images) && robot.images.length > 0;
  const hasSpecs = Array.isArray(robot.specs) && robot.specs.length > 0;

  return (
    <div
      style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section
        className="relative flex items-end pt-32 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
        style={{ minHeight: "40vh" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 70% at 50% 0%, rgba(0,51,153,0.35) 0%, transparent 70%)",
          }}
        />
        {/* Background year */}
        <span
          className="absolute right-8 bottom-0 text-[18rem] font-extrabold leading-none select-none pointer-events-none"
          style={{ color: "rgba(255,205,0,0.04)" }}
        >
          {robot.year}
        </span>
        <div className="relative max-w-5xl mx-auto w-full">
          <AnimateOnScroll>
            <span
              className="inline-block text-sm font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4"
              style={{
                backgroundColor: "rgba(255,205,0,0.12)",
                color: "#FFCD00",
              }}
            >
              {robot.year}
            </span>
            <h1 className="display-title text-4xl sm:text-5xl lg:text-6xl font-black leading-tight">
              {robot.name}
            </h1>
          </AnimateOnScroll>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-12">
        {/* Description */}
        {description && (
          <AnimateOnScroll>
            <div
              className="rounded-2xl p-8 sm:p-10"
              style={{
                backgroundColor: "#1b2d4a",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="prose prose-invert prose-sm max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                  {description}
                </ReactMarkdown>
              </div>
            </div>
          </AnimateOnScroll>
        )}

        {/* Gallery */}
        {hasGallery && (
          <section>
            <AnimateOnScroll>
              <div className="flex items-center gap-4 mb-8">
                <div
                  className="w-8 h-1 rounded-full"
                  style={{ backgroundColor: "#FFCD00" }}
                />
                <h2 className="display-title text-2xl sm:text-3xl font-black">
                  {t("gallery")}
                </h2>
              </div>
            </AnimateOnScroll>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {robot.images.map((src, i) => (
                <AnimateOnScroll key={i} delay={i * 0.07}>
                  <div className="relative aspect-video rounded-xl overflow-hidden">
                    <Image
                      src={src}
                      alt={`${robot.name} image ${i + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                </AnimateOnScroll>
              ))}
            </div>
          </section>
        )}

        {/* Specs table */}
        {hasSpecs && (
          <section>
            <AnimateOnScroll>
              <div className="flex items-center gap-4 mb-8">
                <div
                  className="w-8 h-1 rounded-full"
                  style={{ backgroundColor: "#FFCD00" }}
                />
                <h2 className="display-title text-2xl sm:text-3xl font-black">
                  {t("specs")}
                </h2>
              </div>
            </AnimateOnScroll>
            <AnimateOnScroll delay={0.1}>
              <div
                className="rounded-2xl overflow-hidden"
                style={{
                  backgroundColor: "#1b2d4a",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <table className="w-full">
                  <tbody>
                    {robot.specs.map((spec, i) => (
                      <tr
                        key={i}
                        style={{
                          borderTop:
                            i === 0
                              ? "none"
                              : "1px solid rgba(255,255,255,0.06)",
                        }}
                      >
                        <td
                          className="px-6 py-4 text-sm font-semibold w-2/5"
                          style={{ color: "#FFCD00" }}
                        >
                          {locale === "tr" ? spec.key_tr : spec.key_en}
                        </td>
                        <td
                          className="px-6 py-4 text-sm"
                          style={{ color: "#9CA3AF" }}
                        >
                          {locale === "tr" ? spec.value_tr : spec.value_en}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </AnimateOnScroll>
          </section>
        )}

        {/* Back link */}
        <AnimateOnScroll delay={0.15}>
          <a
            href={`/${locale}/robots`}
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
        </AnimateOnScroll>
      </div>
    </div>
  );
}
