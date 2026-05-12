import { setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import WeeklyCard from "@/components/weekly/WeeklyCardDynamic";
import type { Weekly } from "@/types";
import type { Metadata } from "next";

async function getWeeklies() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("weeklies")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("week_date", { ascending: false });
  return (data ?? []) as Weekly[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const title = `${locale === "tr" ? "Haftalık" : "Weekly"} — SPARC 5665`;
  const description =
    locale === "tr"
      ? "SPARC 5665 FRC Takımı'nın haftalık gazetesi."
      : "The weekly newspaper of SPARC 5665 FRC Robotics Team.";
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
  };
}

function formatDate(iso: string, locale: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString(
    locale === "tr" ? "tr-TR" : "en-GB",
    { day: "numeric", month: "long", year: "numeric" },
  );
}

export default async function WeeklyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const weeklies = await getWeeklies();
  const openLabel = locale === "tr" ? "Aç" : "Open";

  return (
    <div
      style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section className="pt-32 pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display-title text-4xl sm:text-5xl lg:text-6xl font-black leading-none mb-2">
              {locale === "tr" ? "Haftalık" : "Weekly"}
            </h1>
            <p className="text-base" style={{ color: "#9CA3AF" }}>
              {locale === "tr"
                ? "Takımımızın haftalık gazetesi"
                : "Our team's weekly newspaper"}
            </p>
          </div>
          <span
            className="display-title text-5xl font-black tabular-nums"
            style={{ color: "#FFCD00" }}
          >
            {weeklies.length || ""}
          </span>
        </div>
      </section>

      {/* Card grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {weeklies.length === 0 ? (
          <AnimateOnScroll>
            <p
              className="text-center py-24 text-lg"
              style={{ color: "#9CA3AF" }}
            >
              {locale === "tr"
                ? "Henüz baskı eklenmemiş."
                : "No editions yet."}
            </p>
          </AnimateOnScroll>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {weeklies.map((w, i) => (
              <AnimateOnScroll key={w.id} delay={Math.min(i * 0.05, 0.3)}>
                <WeeklyCard
                  title={locale === "tr" ? w.title_tr : w.title_en}
                  date={formatDate(w.week_date, locale)}
                  pdfUrl={w.pdf_url}
                  openLabel={openLabel}
                />
              </AnimateOnScroll>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
