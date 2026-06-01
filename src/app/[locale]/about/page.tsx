import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { renderIcon } from "@/lib/resource-icons";
import { safeExternalHref } from "@/lib/safe-href";
import type { Metadata } from "next";
import type { Program, AboutValue } from "@/types";
async function getAboutData() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const [{ data: settings }, { data: programs }, { data: aboutValues }] =
    await Promise.all([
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
          "about_values_enabled",
        ]),
      supabase
        .from("programs")
        .select("*")
        .eq("is_active", true)
        .order("display_order"),
      supabase
        .from("about_values")
        .select("*")
        .eq("is_active", true)
        .order("display_order"),
    ]);
  return {
    settings: settings ?? [],
    programs: (programs ?? []) as Program[],
    aboutValues: (aboutValues ?? []) as AboutValue[],
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const title = `${t("title")} — SPARC 5665`;
  const description =
    locale === "tr"
      ? "SPARC 5665 FRC Takımı hakkında bilgi edinin."
      : "Learn about SPARC 5665 FRC Robotics Team.";
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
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

  const { settings, programs, aboutValues } = await getAboutData();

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
  const valuesEnabled = get("about_values_enabled") !== "false";

  const STATS = [
    { label: t("founded"), value: get("about_founded") || "2015" },
    { label: "Members", value: get("about_member_count") || "94" },
    { label: "Awards", value: get("about_award_count") || "26" },
    { label: "Robots Built", value: get("about_robot_count") || "19" },
    { label: "Graduates", value: get("about_graduate_count") || "100+" },
  ];

  return (
    <div
      style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}
    >
      {/* Page Hero */}
      <section className="pt-32 pb-14 px-4 sm:px-6 lg:px-8">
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
                    2015 under the umbrella of Fenerbahçe Sönmez. We are a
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
      {valuesEnabled && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="display-title text-2xl font-black mb-10">
            {t("values_title")}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
            {aboutValues.map((v, i) => (
              <AnimateOnScroll key={v.id} delay={i * 0.07}>
                <div
                  className="rounded-2xl p-6 flex flex-col gap-3 h-full"
                  style={{
                    backgroundColor: "#1b2d4a",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xl"
                    style={{
                      backgroundColor: "rgba(255,205,0,0.1)",
                      color: "#FFCD00",
                    }}
                  >
                    {renderIcon(v.icon)}
                  </span>
                  <span className="text-base font-semibold text-white">
                    {locale === "tr" ? v.label_tr : v.label_en}
                  </span>
                </div>
              </AnimateOnScroll>
            ))}
          </div>
        </section>
      )}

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
            {(programs ?? []).map((program, i) => {
              const name = locale === "tr" ? program.name_tr : program.name_en;
              const desc =
                locale === "tr"
                  ? program.description_tr
                  : program.description_en;
              const programHref = safeExternalHref(program.href);
              const cardInner = (
                <div
                  className="rounded-2xl p-6 flex flex-col gap-3 h-full transition-transform duration-300 group-hover:-translate-y-1"
                  style={{
                    backgroundColor: "#1b2d4a",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xl"
                    style={{
                      backgroundColor: "rgba(255,205,0,0.1)",
                      color: "#FFCD00",
                    }}
                  >
                    {renderIcon(program.icon)}
                  </span>
                  <span className="text-base font-bold text-white leading-snug">
                    {name}
                  </span>
                  {desc && (
                    <p
                      className="text-sm leading-relaxed flex-1"
                      style={{ color: "#9CA3AF" }}
                    >
                      {desc}
                    </p>
                  )}
                  {programHref && (
                    <span
                      className="inline-flex items-center gap-1.5 text-sm font-semibold mt-auto pt-1"
                      style={{ color: "#FFCD00" }}
                    >
                      {locale === "tr" ? "Ziyaret Et" : "Visit"}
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
                  )}
                </div>
              );
              return (
                <AnimateOnScroll key={program.id} delay={i * 0.07}>
                  {programHref ? (
                    <a
                      href={programHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block h-full"
                    >
                      {cardInner}
                    </a>
                  ) : (
                    <div className="group block h-full">{cardInner}</div>
                  )}
                </AnimateOnScroll>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
