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
    <section className="w-full py-20 px-4 section-mid section-shell">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-baseline justify-between mb-2 flex-wrap gap-4">
          <h2 className="text-xl font-bold text-white">
            {locale === "tr" ? "Son Ödüller" : "Recent Awards"}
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
          <div>
            {displayed.map((award, i) => {
              const title = locale === "tr" ? award.title_tr : award.title_en;
              const event = locale === "tr" ? award.event_tr : award.event_en;
              return (
                <div
                  key={award.id}
                  className="flex gap-5 py-4 -mx-1 px-1 transition-colors hover:bg-white/[0.025] rounded"
                  style={{
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                    borderBottom: i === displayed.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
                  }}
                >
                  <span
                    className="shrink-0 tabular-nums text-sm font-bold w-9 pt-0.5"
                    style={{ color: "#FFCD00" }}
                  >
                    {award.year}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white leading-snug">{title}</p>
                    <p className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>{event}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
