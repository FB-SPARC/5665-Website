import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { Link } from "@/i18n/navigation";

interface Props {
  title: string;
  body: string;
}

const STATS = [
  { label: "Founded", value: "2015" },
  { label: "Active Members", value: "94" },
  { label: "Awards", value: "26" },
  { label: "Alumni in STEM", value: "100+" },
];

export default function AboutTeaser({ title, body }: Props) {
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
            <Link href="/about" className="btn-accent px-7 py-3.5 text-sm w-fit">
              Learn More
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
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
            {STATS.map(({ label, value }) => (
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
            ))}
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
