import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import type { Award } from "@/types";
import type { Metadata } from "next";

async function getAwards() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("awards")
    .select("*")
    .eq("is_active", true)
    .order("year", { ascending: false })
    .order("display_order");
  return (data ?? []) as Award[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "awards" });
  return {
    title: `${t("title")} — SPARC 5665`,
    description:
      locale === "tr"
        ? "SPARC 5665 FRC Takımının kazandığı ödüller ve başarılar."
        : "Awards and achievements earned by SPARC 5665 FRC Robotics Team.",
  };
}

export default async function AwardsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "awards" });

  const allAwards = await getAwards();

  const grouped = allAwards.reduce(
    (acc: Record<number, Award[]>, award: Award) => {
      if (!acc[award.year]) acc[award.year] = [];
      acc[award.year].push(award);
      return acc;
    },
    {},
  );

  const years = Object.keys(grouped)
    .map(Number)
    .sort((a, b) => b - a);

  return (
    <div
      style={{ backgroundColor: "#0A0F1E", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section
        className="relative flex flex-col items-center justify-center text-center px-4 overflow-hidden"
        style={{ minHeight: "40vh", paddingTop: "8rem", paddingBottom: "5rem" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(255,205,0,0.12) 0%, transparent 70%)",
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto">
          <AnimateOnScroll>
            <p
              className="text-sm font-semibold tracking-[0.3em] uppercase mb-4"
              style={{ color: "#FFCD00" }}
            >
              {t("subtitle")}
            </p>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-none mb-8 uppercase">
              {locale === "tr"
                ? "ÖDÜLLER VE BAŞARILAR"
                : "AWARDS & ACHIEVEMENTS"}
            </h1>
            <div
              className="inline-flex items-center gap-3 px-6 py-3 rounded-full font-bold text-lg"
              style={{ backgroundColor: "#FFCD00", color: "#0A0F1E" }}
            >
              <span className="text-2xl font-black">26</span>
              <span className="text-base font-semibold">{t("total")}</span>
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Timeline grouped by year */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {years.length === 0 ? (
          <AnimateOnScroll>
            <p
              className="text-center py-24 text-lg"
              style={{ color: "#9CA3AF" }}
            >
              {locale === "tr"
                ? "Henüz ödül eklenmemiş."
                : "No awards to display yet."}
            </p>
          </AnimateOnScroll>
        ) : (
          <div className="space-y-16">
            {years.map((year) => (
              <div key={year}>
                <AnimateOnScroll>
                  <div className="flex items-center gap-4 mb-8">
                    <span
                      className="text-4xl md:text-5xl font-black leading-none"
                      style={{ color: "#FFCD00" }}
                    >
                      {year}
                    </span>
                    <div
                      className="flex-1 h-px"
                      style={{ backgroundColor: "rgba(255,205,0,0.2)" }}
                    />
                    <span
                      className="text-sm font-semibold"
                      style={{ color: "#9CA3AF" }}
                    >
                      {grouped[year].length}{" "}
                      {grouped[year].length === 1
                        ? locale === "tr"
                          ? "ödül"
                          : "award"
                        : locale === "tr"
                          ? "ödül"
                          : "awards"}
                    </span>
                  </div>
                </AnimateOnScroll>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {grouped[year].map((award, i) => {
                    const title =
                      locale === "tr" ? award.title_tr : award.title_en;
                    const event =
                      locale === "tr" ? award.event_tr : award.event_en;
                    const category =
                      locale === "tr" ? award.category_tr : award.category_en;

                    return (
                      <AnimateOnScroll
                        key={award.id}
                        delay={Math.min(i * 0.07, 0.35)}
                      >
                        <div
                          className="award-card group flex flex-col gap-3 rounded-2xl p-5 h-full transition-all duration-300 hover:-translate-y-1"
                          style={{
                            backgroundColor: "#111827",
                            border: "1px solid rgba(255,205,0,0.15)",
                          }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className="text-xs font-black uppercase tracking-widest px-2.5 py-1 rounded-full flex-shrink-0"
                              style={{
                                backgroundColor: "rgba(255,205,0,0.15)",
                                color: "#FFCD00",
                              }}
                            >
                              {year}
                            </span>
                            {category && (
                              <span
                                className="text-xs font-semibold px-2.5 py-1 rounded-full text-right"
                                style={{
                                  backgroundColor: "rgba(0,51,153,0.3)",
                                  color: "#93b4ff",
                                }}
                              >
                                {category}
                              </span>
                            )}
                          </div>

                          <h3 className="text-base font-bold text-white leading-snug flex-1">
                            {title}
                          </h3>

                          <p className="text-sm" style={{ color: "#9CA3AF" }}>
                            {event}
                          </p>
                        </div>
                      </AnimateOnScroll>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
