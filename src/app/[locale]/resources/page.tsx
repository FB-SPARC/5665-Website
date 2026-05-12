import { getTranslations, setRequestLocale } from "next-intl/server";
import { renderIcon } from "@/lib/resource-icons";
import { safeExternalHref } from "@/lib/safe-href";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import type { Resource } from "@/types";
import type { Metadata } from "next";

async function getResources() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("resources")
    .select("*")
    .eq("is_active", true)
    .order("category")
    .order("display_order");
  return (data ?? []) as Resource[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "resources" });
  const title = `${t("title")} — SPARC 5665`;
  const description = t("subtitle");
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
  };
}

// ─── Category config ───────────────────────────────────────────────────────

type Category = Resource["category"];

const CATEGORY_ORDER: Category[] = ["technical", "media", "external"];

const CAT_KEY: Record<
  Category,
  "cat_technical" | "cat_media" | "cat_external"
> = {
  technical: "cat_technical",
  media: "cat_media",
  external: "cat_external",
};

// ─── Card ──────────────────────────────────────────────────────────────────

function ResourceCard({
  resource,
  locale,
  visitLabel,
  soonLabel,
}: {
  resource: Resource;
  locale: string;
  visitLabel: string;
  soonLabel: string;
}) {
  const label = locale === "tr" ? resource.label_tr : resource.label_en;
  const desc = locale === "tr" ? resource.desc_tr : resource.desc_en;

  const cardBody = (
    <>
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xl"
        style={{ backgroundColor: "rgba(255,205,0,0.1)", color: "#FFCD00" }}
      >
        {renderIcon(resource.icon)}
      </div>

      <div className="flex flex-col gap-1 flex-1">
        <h3 className="text-base font-bold text-white leading-snug">{label}</h3>
        {desc && (
          <p className="text-sm leading-relaxed" style={{ color: "#9CA3AF" }}>
            {desc}
          </p>
        )}
      </div>

      {safeExternalHref(resource.href) ? (
        <span
          className="inline-flex items-center gap-1.5 text-sm font-semibold mt-auto pt-1"
          style={{ color: "#FFCD00" }}
        >
          {visitLabel}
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
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            <path d="M7 17 17 7M7 7h10v10" />
          </svg>
        </span>
      ) : (
        <span
          className="inline-flex items-center text-xs font-semibold mt-auto pt-1 px-2 py-0.5 rounded-full w-fit"
          style={{
            backgroundColor: "rgba(255,255,255,0.05)",
            color: "#6B7280",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          {soonLabel}
        </span>
      )}
    </>
  );

  const cardStyle = {
    backgroundColor: "#1b2d4a",
    border: "1px solid rgba(255,255,255,0.06)",
  };

  const href = safeExternalHref(resource.href);
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group block h-full"
      >
        <div
          className="flex flex-col gap-3 rounded-2xl p-5 h-full transition-transform duration-300 group-hover:-translate-y-1"
          style={cardStyle}
        >
          {cardBody}
        </div>
      </a>
    );
  }

  return (
    <div className="group block h-full">
      <div
        className="flex flex-col gap-3 rounded-2xl p-5 h-full"
        style={cardStyle}
      >
        {cardBody}
      </div>
    </div>
  );
}

// ─── Section header ────────────────────────────────────────────────────────

function SectionHeader({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div
        className="w-1 h-5 rounded-full shrink-0"
        style={{ backgroundColor: "#FFCD00" }}
      />
      <h2
        className="display-title text-sm font-black tracking-[0.18em] uppercase"
        style={{ color: "#FFCD00" }}
      >
        {label}
      </h2>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────

export default async function ResourcesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "resources" });

  const allResources = await getResources();
  const visitLabel = t("visit");
  const soonLabel = t("soon");

  const grouped = CATEGORY_ORDER.map((cat) => ({
    cat,
    label: t(CAT_KEY[cat]),
    items: allResources.filter((r) => r.category === cat),
  })).filter(({ items }) => items.length > 0);

  return (
    <div
      style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}
    >
      {/* Page hero */}
      <section className="pt-32 pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="display-title text-4xl sm:text-5xl lg:text-6xl font-black leading-none mb-3">
            {t("title")}
          </h1>
          <p
            className="text-base md:text-lg max-w-2xl"
            style={{ color: "#9CA3AF" }}
          >
            {t("subtitle")}
          </p>
        </div>
      </section>

      {/* Content */}
      {grouped.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <p className="text-lg font-medium" style={{ color: "#9CA3AF" }}>
            {t("coming_soon")}
          </p>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col gap-16">
          {grouped.map(({ cat, label, items }, sectionIdx) => (
            <AnimateOnScroll key={cat}>
              {sectionIdx > 0 && (
                <div
                  className="-mt-8 mb-16"
                  style={{
                    height: "1px",
                    backgroundColor: "rgba(255,255,255,0.05)",
                  }}
                />
              )}
              <SectionHeader label={label} />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map((resource, i) => (
                  <AnimateOnScroll key={resource.id} delay={i * 0.06}>
                    <ResourceCard
                      resource={resource}
                      locale={locale}
                      visitLabel={visitLabel}
                      soonLabel={soonLabel}
                    />
                  </AnimateOnScroll>
                ))}
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      )}
    </div>
  );
}
