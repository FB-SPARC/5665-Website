import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { Link } from "@/i18n/navigation";
import type { Robot } from "@/types";
import type { Metadata } from "next";

async function getRobots() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("robots")
    .select("*")
    .eq("is_active", true)
    .order("year", { ascending: false });
  return (data ?? []) as Robot[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "robots" });
  const title = `${t("title")} — SPARC 5665`;
  const description =
    locale === "tr"
      ? "SPARC 5665 FRC Takımının her sezon inşa ettiği robotları inceleyin."
      : "Browse every robot built by SPARC 5665 FRC Robotics Team over the seasons.";
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
  };
}

export default async function RobotsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "robots" });

  const allRobots = await getRobots();

  return (
    <div
      style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section
        className="pt-32 pb-14 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="display-title text-4xl sm:text-5xl lg:text-6xl font-black leading-none">
            {t("title")}
          </h1>
          {allRobots.length > 1 && allRobots[0].year !== allRobots[allRobots.length - 1].year && (
            <p className="text-sm tabular-nums" style={{ color: "#9CA3AF" }}>
              {allRobots[allRobots.length - 1].year}–{allRobots[0].year}
            </p>
          )}
        </div>
      </section>

      {/* Robots grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {allRobots.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allRobots.map((robot, i) => (
              <AnimateOnScroll key={robot.id} delay={i * 0.07}>
                <Link href={`/robots/${robot.slug}`} className="group block">
                  <article
                    className="rounded-2xl overflow-hidden flex flex-col transition-all duration-300 group-hover:-translate-y-1"
                    style={{
                      backgroundColor: "#1b2d4a",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    {/* Year banner */}
                    <div
                      className="relative flex items-center justify-center py-10 overflow-hidden"
                      style={{
                        background:
                          "linear-gradient(135deg, #162845 0%, #1b2d4a 100%)",
                      }}
                    >
                      {/* Large faded year */}
                      <span
                        className="absolute text-8xl font-extrabold select-none pointer-events-none transition-transform duration-300 group-hover:scale-110"
                        style={{ color: "rgba(255,205,0,0.07)", lineHeight: 1 }}
                      >
                        {robot.year}
                      </span>
                      {/* Visible year */}
                      <span
                        className="display-title relative text-5xl font-black"
                        style={{ color: "#FFCD00" }}
                      >
                        {robot.year}
                      </span>
                      {/* Bottom accent */}
                      <div
                        className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{ backgroundColor: "#FFCD00" }}
                      />
                    </div>
                    {/* Info */}
                    <div className="p-5 flex flex-col gap-2">
                      <h3 className="text-base font-bold text-white leading-snug">
                        {robot.name}
                      </h3>
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-semibold"
                        style={{ color: "#FFCD00" }}
                      >
                        {t("view")}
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
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </span>
                    </div>
                  </article>
                </Link>
              </AnimateOnScroll>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-4xl"
              style={{ backgroundColor: "rgba(255,205,0,0.1)" }}
            >
              🤖
            </div>
            <p className="text-lg font-medium" style={{ color: "#9CA3AF" }}>
              {t("coming_soon")}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
