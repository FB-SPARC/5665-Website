import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import type { Metadata } from "next";
import type { Program } from "@/types";

async function getAboutData() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const [{ data: settings }, { data: programs }] = await Promise.all([
    supabase
      .from("site_settings")
      .select("key, value_en, value_tr")
      .in("key", [
        "about_title",
        "about_body",
        "about_founded",
        "about_member_count",
        "about_award_count",
        "about_robot_count",
        "about_graduate_count",
      ]),
    supabase
      .from("programs")
      .select("*")
      .eq("is_active", true)
      .order("display_order"),
  ]);
  return { settings: settings ?? [], programs: (programs ?? []) as Program[] };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  return {
    title: `${t("title")} — SPARC 5665`,
    description:
      locale === "tr"
        ? "SPARC 5665 FRC Takımı hakkında bilgi edinin."
        : "Learn about SPARC 5665 FRC Robotics Team.",
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });

  const { settings, programs } = await getAboutData();

  const get = (key: string) => {
    const row = settings?.find(
      (s: { key: string; value_en: string | null; value_tr: string | null }) =>
        s.key === key,
    );
    return locale === "tr"
      ? (row?.value_tr ?? row?.value_en ?? "")
      : (row?.value_en ?? "");
  };

  const aboutTitle = get("about_title") || t("title");
  const aboutBody = get("about_body") || "";

  const STATS = [
    { label: t("founded"), value: get("about_founded") || "2015" },
    { label: "Members", value: get("about_member_count") || "94" },
    { label: "Awards", value: get("about_award_count") || "26" },
    { label: "Robots Built", value: get("about_robot_count") || "19" },
    { label: "Graduates", value: get("about_graduate_count") || "100+" },
  ];

  const values = t.raw("values") as string[];
  const valueIcons = ["🤝", "🤲", "💡", "🔍", "✅", "⚽"];

  return (
    <div
      style={{ backgroundColor: "#0A0F1E", color: "#fff", minHeight: "100vh" }}
    >
      {/* Page Hero */}
      <section
        className="relative flex items-center justify-center text-center overflow-hidden"
        style={{ minHeight: "40vh" }}
      >
        {/* Yellow radial glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(255,205,0,0.10) 0%, transparent 70%)",
          }}
        />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16">
          <AnimateOnScroll>
            <p
              className="text-xs font-bold tracking-[0.3em] uppercase mb-4"
              style={{ color: "#FFCD00" }}
            >
              Who We Are
            </p>
            <div
              className="w-12 h-0.5 mx-auto mb-6 rounded-full"
              style={{ backgroundColor: "#FFCD00" }}
            />
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-none text-white">
              {aboutTitle}
            </h1>
          </AnimateOnScroll>
        </div>
        {/* Bottom border */}
        <div
          className="absolute bottom-0 left-0 right-0"
          style={{ height: "1px", backgroundColor: "rgba(255,205,0,0.15)" }}
        />
      </section>

      {/* Two-column: body + stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Long-form text */}
          <AnimateOnScroll direction="left">
            <div>
              <p
                className="text-xs font-bold tracking-[0.3em] uppercase mb-3"
                style={{ color: "#FFCD00" }}
              >
                Our Story
              </p>
              <div
                className="w-10 h-0.5 mb-6 rounded-full"
                style={{ backgroundColor: "#FFCD00" }}
              />
            </div>
            <div className="text-base leading-8" style={{ color: "#9CA3AF" }}>
              {aboutBody ? (
                aboutBody
                  .split("\n")
                  .filter(Boolean)
                  .map((paragraph: string, i: number) => (
                    <p key={i} className="mb-4">
                      {paragraph}
                    </p>
                  ))
              ) : (
                <>
                  <p className="mb-4">
                    SPARC 5665 is a FIRST Robotics Competition team founded in
                    2015 under the umbrella of Fenerbahçe Doğuş. We are a
                    passionate group of students and mentors committed to
                    advancing STEM education through the excitement of
                    competitive robotics.
                  </p>
                  <p className="mb-4">
                    Our team participates in FRC every season, designing,
                    building, programming, and driving robots in high-energy
                    competitions. Beyond the competition floor, we run outreach
                    programs that reach thousands of young learners across
                    Turkey and internationally.
                  </p>
                  <p className="mb-4">
                    We believe that robotics is a gateway to critical thinking,
                    creativity, and collaboration — skills that stay with our
                    members long after they leave the team. With over 100
                    graduates in engineering, science, and technology fields,
                    the impact of SPARC extends far beyond trophies and medals.
                  </p>
                </>
              )}
            </div>
          </AnimateOnScroll>

          {/* Stats */}
          <AnimateOnScroll direction="right">
            <div className="grid grid-cols-2 gap-6">
              {STATS.map(({ label, value }, i) => (
                <div
                  key={i}
                  className="rounded-2xl p-6 flex flex-col gap-2"
                  style={{
                    backgroundColor: "#111827",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <span
                    className="text-4xl font-extrabold"
                    style={{ color: "#FFCD00" }}
                  >
                    {value}
                  </span>
                  <span
                    className="text-sm font-medium"
                    style={{ color: "#9CA3AF" }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <AnimateOnScroll>
          <div className="flex items-center gap-4 mb-12">
            <div
              className="w-8 h-1 rounded-full"
              style={{ backgroundColor: "#FFCD00" }}
            />
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {t("values_title")}
            </h2>
          </div>
        </AnimateOnScroll>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
          {values.map((value, i) => (
            <AnimateOnScroll key={i} delay={i * 0.07}>
              <div
                className="rounded-2xl p-6 flex flex-col gap-3 h-full"
                style={{
                  backgroundColor: "#111827",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <span className="text-3xl" role="img" aria-label={value}>
                  {valueIcons[i]}
                </span>
                <span className="text-base font-semibold text-white">
                  {value}
                </span>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </section>

      {/* Programs */}
      <section
        className="py-20"
        style={{
          background:
            "linear-gradient(180deg, #0A0F1E 0%, #0d1530 50%, #0A0F1E 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimateOnScroll>
            <div className="flex items-center gap-4 mb-12">
              <div
                className="w-8 h-1 rounded-full"
                style={{ backgroundColor: "#FFCD00" }}
              />
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {t("programs_title")}
              </h2>
            </div>
          </AnimateOnScroll>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(programs ?? []).map((program, i) => (
              <AnimateOnScroll key={program.id} delay={i * 0.07}>
                <div
                  className="rounded-2xl p-6 flex flex-col gap-3"
                  style={{
                    backgroundColor: "#111827",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <span className="text-3xl">{program.icon}</span>
                  <span className="text-base font-bold text-white">
                    {locale === "tr" ? program.name_tr : program.name_en}
                  </span>
                  {(locale === "tr"
                    ? program.description_tr
                    : program.description_en) && (
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: "#9CA3AF" }}
                    >
                      {locale === "tr"
                        ? program.description_tr
                        : program.description_en}
                    </p>
                  )}
                </div>
              </AnimateOnScroll>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
