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
      style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}
    >
      {/* Page Hero */}
      <section
        className="pt-32 pb-14 px-4 sm:px-6 lg:px-8"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="max-w-7xl mx-auto">
          <h1 className="display-title text-4xl sm:text-5xl lg:text-6xl font-black leading-none text-white">
            {aboutTitle}
          </h1>
        </div>
      </section>

      {/* Two-column: body + stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Long-form text */}
          <AnimateOnScroll direction="left">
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
                    backgroundColor: "#1b2d4a",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <span
                    className="display-title text-4xl font-black"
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
        <h2 className="display-title text-2xl font-black mb-10">
          {t("values_title")}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
          {values.map((value, i) => (
            <AnimateOnScroll key={i} delay={i * 0.07}>
              <div
                className="rounded-2xl p-6 flex flex-col gap-3 h-full"
                style={{
                  backgroundColor: "#1b2d4a",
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
            "linear-gradient(180deg, #121f3a 0%, #162845 50%, #121f3a 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="display-title text-2xl font-black mb-10">
            {t("programs_title")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(programs ?? []).map((program, i) => (
              <AnimateOnScroll key={program.id} delay={i * 0.07}>
                <div
                  className="rounded-2xl p-6 flex flex-col gap-3"
                  style={{
                    backgroundColor: "#1b2d4a",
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
