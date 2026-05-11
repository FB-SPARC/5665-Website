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
      className="w-full py-16 px-4 section-shell"
      style={{
        background:
          "linear-gradient(120deg, rgba(255,205,0,0.92) 0%, rgba(255,205,0,0.82) 55%, rgba(255,205,0,0.95) 100%)",
      }}
    >
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
        {STATS.map((stat, i) => (
          <div
            key={stat.labelKey}
            className="flex flex-col items-center text-center"
            style={
              i < STATS.length - 1
                ? {
                    borderRight: "1px solid rgba(10,15,30,0.18)",
                  }
                : undefined
            }
          >
            <span
              className="display-title text-6xl md:text-7xl leading-none mb-3 tabular-nums"
              style={{ color: "#0A0F1E" }}
            >
              {stat.value}
              {stat.suffix}
            </span>
            <span
              className="text-sm font-bold tracking-widest uppercase"
              style={{ color: "rgba(10,15,30,0.7)" }}
            >
              {t(stat.labelKey)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
