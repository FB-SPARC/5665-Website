import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import CountUp from "@/components/ui/CountUp";
import { Link } from "@/i18n/navigation";

interface StatItem {
  label: string;
  value: string;
}

interface Props {
  title: string;
  body: string;
  stats?: StatItem[];
}

const DEFAULT_STATS = [
  { label: "Founded",        countTo: null, value: "2015", suffix: "" },
  { label: "Active Members", countTo: 94,   value: "94",   suffix: "" },
  { label: "Awards",         countTo: 26,   value: "26",   suffix: "" },
  { label: "Alumni in STEM", countTo: 100,  value: "100",  suffix: "+" },
];

export default function AboutTeaser({ title, body, stats }: Props) {
  return (
    <section className="w-full py-24 px-4 section-dark section-shell">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <AnimateOnScroll direction="left">
          <div className="flex flex-col gap-6">
            <h2 className="display-title text-4xl md:text-5xl font-black text-white leading-tight">
              {title}
            </h2>
            <p className="text-base md:text-lg leading-relaxed" style={{ color: "#D4DAE7" }}>
              {body}
            </p>
            <Link href="/about" className="btn-ghost px-7 py-3.5 rounded-full text-sm w-fit">
              Learn More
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
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </AnimateOnScroll>

        <AnimateOnScroll direction="right" delay={0.12}>
          <div className="grid grid-cols-2 gap-x-10 gap-y-8">
            {stats ? (
              stats.map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-1.5">
                  <span className="display-title text-4xl md:text-5xl font-black text-white leading-none tabular-nums">
                    {value}
                  </span>
                  <span
                    className="text-xs font-semibold uppercase tracking-widest"
                    style={{ color: "#9CA3AF" }}
                  >
                    {label}
                  </span>
                </div>
              ))
            ) : (
              DEFAULT_STATS.map(({ label, countTo, value, suffix }) => (
                <div key={label} className="flex flex-col gap-1.5">
                  {countTo !== null ? (
                    <CountUp
                      to={countTo}
                      suffix={suffix}
                      className="display-title text-4xl md:text-5xl font-black text-white leading-none tabular-nums"
                    />
                  ) : (
                    <span className="display-title text-4xl md:text-5xl font-black text-white leading-none tabular-nums">
                      {value}
                    </span>
                  )}
                  <span
                    className="text-xs font-semibold uppercase tracking-widest"
                    style={{ color: "#9CA3AF" }}
                  >
                    {label}
                  </span>
                </div>
              ))
            )}
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
