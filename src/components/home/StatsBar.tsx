import { getTranslations } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import CountUp from "@/components/ui/CountUp";

async function getStatSettings() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("site_settings")
    .select("key, value_en")
    .in("key", [
      "about_award_count",
      "about_robot_count",
      "about_graduate_count",
      "about_member_count",
      "award_streak_rank",
    ]);
  return (data ?? []) as { key: string; value_en: string | null }[];
}

function parseStatValue(
  raw: string | null | undefined,
  fallback: number,
): { to: number; suffix: string } {
  if (!raw) return { to: fallback, suffix: "" };
  const match = raw.trim().match(/^(\d+)(.*)$/);
  if (!match) return { to: fallback, suffix: "" };
  return { to: parseInt(match[1], 10), suffix: match[2].trim() };
}

type LabelKey = "stats_awards" | "stats_robots" | "stats_graduates" | "stats_members" | "stats_streak";

export default async function StatsBar() {
  const [t, settings] = await Promise.all([
    getTranslations("home"),
    getStatSettings(),
  ]);

  const get = (key: string) =>
    settings.find((s) => s.key === key)?.value_en ?? null;

  const STATS: { to: number; suffix: string; labelKey: LabelKey }[] = [
    { ...parseStatValue(get("about_award_count"), 26),    labelKey: "stats_awards" },
    { ...parseStatValue(get("about_robot_count"), 19),    labelKey: "stats_robots" },
    { ...parseStatValue(get("about_graduate_count"), 100), labelKey: "stats_graduates" },
    { ...parseStatValue(get("about_member_count"), 94),   labelKey: "stats_members" },
  ];

  const streakRank = get("award_streak_rank") ?? "2nd";

  return (
    <section
      className="w-full py-10 px-4"
      style={{
        backgroundColor: "#0e1a30",
        borderTop: "1px solid rgba(255,205,0,0.12)",
        borderBottom: "1px solid rgba(255,205,0,0.08)",
      }}
    >
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-4">
        {STATS.map((stat) => (
          <div
            key={stat.labelKey}
            className="flex flex-col items-center text-center"
            style={{ borderRight: "1px solid rgba(255,255,255,0.06)" }}
          >
            <CountUp
              to={stat.to}
              suffix={stat.suffix}
              className="display-title text-5xl md:text-6xl leading-none mb-2 tabular-nums"
              style={{ color: "#FFCD00" }}
            />
            <span
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: "#9CA3AF" }}
            >
              {t(stat.labelKey)}
            </span>
          </div>
        ))}
        {/* Streak rank — static text, not a CountUp */}
        <div className="col-span-2 md:col-span-1 flex flex-col items-center text-center">
          <span
            className="display-title text-5xl md:text-6xl leading-none mb-2"
            style={{ color: "#FFCD00" }}
          >
            {streakRank}
          </span>
          <span
            className="text-xs font-bold tracking-widest uppercase"
            style={{ color: "#9CA3AF" }}
          >
            {t("stats_streak")}
          </span>
        </div>
      </div>
    </section>
  );
}
