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
    .select("key, value_en, value_tr")
    .in("key", [
      "about_award_count",
      "about_robot_count",
      "about_graduate_count",
      "about_member_count",
      "award_streak_rank",
    ]);
  return (data ?? []) as { key: string; value_en: string | null; value_tr: string | null }[];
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

export default async function StatsBar({ locale = "en" }: { locale?: string }) {
  const [t, settings] = await Promise.all([
    getTranslations("home"),
    getStatSettings(),
  ]);

  const get = (key: string) =>
    settings.find((s) => s.key === key)?.value_en ?? null;

  const getLocalized = (key: string) => {
    const row = settings.find((s) => s.key === key);
    if (!row) return null;
    return (locale === "tr" ? row.value_tr : row.value_en) ?? null;
  };

  const STATS: { to: number; suffix: string; labelKey: LabelKey }[] = [
    { ...parseStatValue(get("about_award_count"), 26),    labelKey: "stats_awards" },
    { ...parseStatValue(get("about_robot_count"), 19),    labelKey: "stats_robots" },
    { ...parseStatValue(get("about_graduate_count"), 100), labelKey: "stats_graduates" },
    { ...parseStatValue(get("about_member_count"), 94),   labelKey: "stats_members" },
  ];

  const rawStreak = getLocalized("award_streak_rank") ?? (locale === "tr" ? "2." : "2nd");
  const streak = parseStatValue(rawStreak, 2);
  streak.suffix = streak.suffix.toUpperCase();

  const ALL_STATS = [
    ...STATS.map((s) => ({ ...s })),
    { ...streak, labelKey: "stats_streak" as LabelKey },
  ];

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
        {ALL_STATS.map((stat, i) => (
          <div
            key={stat.labelKey}
            className={`relative flex flex-col items-center text-center${i === ALL_STATS.length - 1 ? " col-span-2 md:col-span-1" : ""}`}
          >
            {i < ALL_STATS.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 -right-4 w-px bg-white/[0.06] md:-right-2 ${i % 2 === 1 ? "hidden md:block" : ""}`}
              />
            )}
            <CountUp
              to={stat.to}
              suffix={stat.suffix}
              duration={Math.min(1.8, Math.max(0.5, stat.to * 0.06))}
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
      </div>
    </section>
  );
}
