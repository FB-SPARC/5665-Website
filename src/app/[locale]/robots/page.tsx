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
  return {
    title: `${t("title")} — SPARC 5665`,
    description:
      locale === "tr"
        ? "SPARC 5665 FRC Takımının her sezon inşa ettiği robotları inceleyin."
        : "Browse every robot built by SPARC 5665 FRC Robotics Team over the seasons.",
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
      style={{ backgroundColor: "#0A0F1E", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section
        className="relative flex items-end pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
        style={{ minHeight: "35vh" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(0,51,153,0.3) 0%, transparent 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto w-full">
          <AnimateOnScroll>
            <div
              className="w-16 h-1 rounded-full mb-6"
              style={{ backgroundColor: "#FFCD00" }}
            />
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none">
              {t("title")}
            </h1>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Robots grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {allRobots.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allRobots.map((robot, i) => (
              <AnimateOnScroll key={robot.id} delay={i * 0.07}>
                <Link href={`/robots/${robot.year}`} className="group block">
                  <article
                    className="rounded-2xl overflow-hidden flex flex-col transition-all duration-300 group-hover:-translate-y-1"
                    style={{
                      backgroundColor: "#111827",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    {/* Year banner */}
                    <div
                      className="relative flex items-center justify-center py-10 overflow-hidden"
                      style={{
                        background:
                          "linear-gradient(135deg, #0d1530 0%, #111827 100%)",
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
                        className="relative text-5xl font-extrabold tracking-tight"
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
                        View Robot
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
              Robot profiles coming soon.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
