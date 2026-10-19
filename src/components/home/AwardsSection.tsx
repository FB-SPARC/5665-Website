import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { Link } from "@/i18n/navigation";
import type { Award } from "@/types";
import AwardVisual from "@/components/awards/AwardVisual";
import { awardReference } from "@/lib/award-reference";

interface Props {
  awards: Award[];
  locale: string;
  viewAllLabel: string;
}

export default function AwardsSection({ awards, locale, viewAllLabel }: Props) {
  const displayed = awards.slice(0, 6);

  return (
    <section className="w-full py-20 px-4 section-mid section-shell">
      <div className="max-w-6xl mx-auto">
        <AnimateOnScroll>
          <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
            <div>
              <p
                className="display-eyebrow text-sm font-semibold mb-2"
                style={{ color: "#FFCD00" }}
              >
                {locale === "tr" ? "Başarılar" : "Achievements"}
              </p>
              <h2 className="display-title text-3xl md:text-5xl font-black text-white">
                {locale === "tr"
                  ? "Ödüller ve Tanınma"
                  : "Awards & Recognition"}
              </h2>
            </div>
            <Link
              href="/awards"
              className="btn-ghost px-5 py-2.5 rounded-full text-sm"
            >
              {viewAllLabel}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </Link>
          </div>
        </AnimateOnScroll>

        {displayed.length === 0 ? (
          <AnimateOnScroll>
            <p className="text-center py-12" style={{ color: "#9CA3AF" }}>
              {locale === "tr"
                ? "Henüz ödül eklenmemiş."
                : "No awards to display yet."}
            </p>
          </AnimateOnScroll>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayed.map((award, i) => {
              const title = locale === "tr" ? award.title_tr || award.title_en : award.title_en;
              const event = locale === "tr" ? award.event_tr || award.event_en : award.event_en;

              return (
                <AnimateOnScroll
                  key={award.id}
                  delay={Math.min(i * 0.08, 0.4)}
                  direction="up"
                >
                  <Link
                    href={`/awards/${award.id}`}
                    className="panel-card flex items-start gap-3 rounded-2xl p-5 h-full transition-all duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow-400"
                    style={{
                      borderColor: "rgba(255,205,0,0.18)",
                    }}
                  >
                    <div className="flex flex-col gap-3 flex-1 min-w-0"><span
                      className="display-title text-3xl font-black leading-none"
                      style={{ color: "#FFCD00" }}
                    >
                      {award.year}
                    </span>
                    <h3 className="text-base font-bold text-white leading-snug wrap-anywhere">
                      {title}
                    </h3>
                    <p className="text-sm" style={{ color: "#9CA3AF" }}>
                      {event}
                    </p></div>
                    <AwardVisual award={award} reference={awardReference(award)} manual={Boolean(award.image_override_url)} />
                  </Link>
                </AnimateOnScroll>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
