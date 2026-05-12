import { getTranslations } from "next-intl/server";

interface Stat {
  value: string;
  suffix: string;
  labelKey:
    | "stats_awards"
    | "stats_robots"
    | "stats_graduates"
    | "stats_members";
}

const STATS: Stat[] = [
  { value: "26", suffix: "", labelKey: "stats_awards" },
  { value: "19", suffix: "", labelKey: "stats_robots" },
  { value: "100", suffix: "+", labelKey: "stats_graduates" },
  { value: "94", suffix: "", labelKey: "stats_members" },
];

export default async function StatsBar() {
  const t = await getTranslations("home");

  return (
    <section
      className="w-full py-10 px-4"
      style={{
        backgroundColor: "#0e1a30",
        borderTop: "1px solid rgba(255,205,0,0.12)",
        borderBottom: "1px solid rgba(255,205,0,0.08)",
      }}
    >
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
        {STATS.map((stat, i) => (
          <div
            key={stat.labelKey}
            className="reveal-up flex flex-col items-center text-center"
            style={{
              animationDelay: `${i * 80}ms`,
              ...(i < STATS.length - 1
                ? { borderRight: "1px solid rgba(255,255,255,0.06)" }
                : {}),
            }}
          >
            <span
              className="display-title text-5xl md:text-6xl leading-none mb-2 tabular-nums"
              style={{ color: "#FFCD00" }}
            >
              {stat.value}
              {stat.suffix}
            </span>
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
