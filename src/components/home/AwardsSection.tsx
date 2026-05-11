import { Link } from "@/i18n/navigation";
import type { Award } from "@/types";

interface Props {
  awards: Award[];
  locale: string;
  viewAllLabel: string;
}

export default function AwardsSection({ awards, locale, viewAllLabel }: Props) {
  const displayed = awards.slice(0, 6);

  return (
    <section className="w-full py-16 px-4 section-mid section-shell">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-baseline justify-between mb-8 flex-wrap gap-4">
          <h2 className="text-2xl font-bold text-white">
            {locale === "tr" ? "Ödüller" : "Awards"}
          </h2>
          <Link
            href="/awards"
            className="text-sm font-semibold transition-colors hover:text-white"
            style={{ color: "#9CA3AF" }}
          >
            {viewAllLabel} →
          </Link>
        </div>

        {displayed.length === 0 ? (
          <p className="py-12 text-center text-sm" style={{ color: "#9CA3AF" }}>
            {locale === "tr" ? "Henüz ödül eklenmemiş." : "No awards to display yet."}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayed.map((award) => {
              const title = locale === "tr" ? award.title_tr : award.title_en;
              const event = locale === "tr" ? award.event_tr : award.event_en;
              return (
                <div
                  key={award.id}
                  className="flex flex-col gap-1.5 p-4 rounded-xl"
                  style={{
                    backgroundColor: "#111827",
                    borderLeft: "3px solid #FFCD00",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderLeftColor: "#FFCD00",
                    borderLeftWidth: "3px",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-white leading-snug flex-1">{title}</p>
                    <span
                      className="shrink-0 text-xs font-bold tabular-nums"
                      style={{ color: "#FFCD00" }}
                    >
                      {award.year}
                    </span>
                  </div>
                  <p className="text-xs" style={{ color: "#9CA3AF" }}>{event}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
