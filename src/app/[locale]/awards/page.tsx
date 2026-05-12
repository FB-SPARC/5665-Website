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

async function getStreakSettings() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("site_settings")
    .select("key, value_en")
    .in("key", ["award_streak_rank", "award_streak_desc_en", "award_streak_desc_tr"]);
  const get = (k: string) => data?.find((d) => d.key === k)?.value_en ?? null;
  return {
    rank: get("award_streak_rank") ?? "2nd",
    descEn: get("award_streak_desc_en"),
    descTr: get("award_streak_desc_tr"),
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "awards" });
  const title = `${t("title")} — SPARC 5665`;
  const description =
    locale === "tr"
      ? "SPARC 5665 FRC Takımının kazandığı ödüller ve başarılar."
      : "Awards and achievements earned by SPARC 5665 FRC Robotics Team.";
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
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

  const [allAwards, streakRank] = await Promise.all([getAwards(), getStreakRank()]);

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
      style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section
        className="pt-32 pb-14 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-5xl mx-auto flex flex-wrap items-end justify-between gap-6">
          <h1 className="display-title text-4xl sm:text-5xl lg:text-6xl font-black leading-none">
            {locale === "tr" ? "Ödüller" : "Awards"}
          </h1>
          <div className="flex items-baseline gap-2 pb-1">
            <span className="display-title text-5xl font-black tabular-nums" style={{ color: "#FFCD00" }}>
              {allAwards.length || 26}
            </span>
            <span className="text-sm" style={{ color: "#9CA3AF" }}>{t("total")}</span>
          </div>
        </div>
      </section>

      {/* Streak callout */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-14">
        <div
          className="flex items-center gap-4 rounded-2xl px-6 py-5"
          style={{
            background: "linear-gradient(135deg, rgba(255,205,0,0.08) 0%, rgba(0,51,153,0.12) 100%)",
            border: "1px solid rgba(255,205,0,0.25)",
          }}
        >
          <span className="text-3xl shrink-0">🏆</span>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: "#D1D5DB" }}>
            {locale === "tr" ? (
              <>
                FRC tarihinde{" "}
                <span className="font-bold" style={{ color: "#FFCD00" }}>
                  en uzun ardışık etkinlik ödül serisinde {streakRank} sıradayız
                </span>
                {" "}— her yarıştığımız etkinlikte ödül kazanma geleneğimizin bir kanıtı.
              </>
            ) : (
              <>
                We hold the{" "}
                <span className="font-bold" style={{ color: "#FFCD00" }}>
                  {streakRank} longest consecutive event award streak in FRC history
                </span>
                {" "}— a testament to our tradition of winning an award at every event we compete in.
              </>
            )}
          </p>
        </div>
      </div>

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
                      className="display-title text-4xl md:text-5xl font-black leading-none"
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
                            backgroundColor: "#1b2d4a",
                            border: award.golden_border
                              ? "1.5px solid rgba(255,205,0,0.75)"
                              : "1px solid rgba(255,205,0,0.15)",
                            boxShadow: award.golden_border
                              ? "0 0 16px rgba(255,205,0,0.15)"
                              : undefined,
                          }}
                        >
                          <h3 className="text-base font-bold text-white leading-snug flex-1">
                            {title}
                          </h3>

                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <p className="text-sm" style={{ color: "#9CA3AF" }}>
                              {event}
                            </p>
                            {category && (
                              <span
                                className="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
                                style={{
                                  backgroundColor: "rgba(0,51,153,0.3)",
                                  color: "#93b4ff",
                                }}
                              >
                                {category}
                              </span>
                            )}
                          </div>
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
