import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { Link } from "@/i18n/navigation";

interface Props {
  title: string;
  body: string;
}

const TEAM_STATS = [
  { label: "Founded", value: "2015" },
  { label: "Members", value: "94" },
  { label: "Awards", value: "26" },
  { label: "Robots Built", value: "19" },
  { label: "Graduates", value: "100+" },
];

export default function AboutTeaser({ title, body }: Props) {
  return (
    <section className="w-full py-24 px-4 section-dark section-shell">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        <AnimateOnScroll direction="left">
          <div className="flex flex-col gap-6">
            <div>
              <p
                className="display-eyebrow text-xs font-bold mb-3"
                style={{ color: "#FFCD00" }}
              >
                About Us
              </p>
              <div
                className="w-12 h-0.5 mb-6 rounded-full"
                style={{ backgroundColor: "#FFCD00" }}
              />
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white leading-tight">
              {title}
            </h2>
            <p
              className="text-base md:text-lg leading-relaxed"
              style={{ color: "#D4DAE7" }}
            >
              {body}
            </p>
            <div className="mt-2">
              <Link href="/about" className="btn-accent px-7 py-3.5 text-sm">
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
          </div>
        </AnimateOnScroll>

        <AnimateOnScroll direction="right" delay={0.15}>
          <div
            className="rounded-2xl overflow-hidden panel-card"
            style={{
              borderLeft: "4px solid #FFCD00",
              borderColor: "rgba(255,205,0,0.24)",
            }}
          >
            <div
              className="px-6 py-4"
              style={{
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                backgroundColor: "rgba(255,205,0,0.05)",
              }}
            >
              <p
                className="text-xs font-bold tracking-[0.25em] uppercase"
                style={{ color: "#FFCD00" }}
              >
                Team at a Glance
              </p>
            </div>
            <div className="p-2">
              {TEAM_STATS.map(({ label, value }, i) => (
                <div
                  key={label}
                  className="flex items-center justify-between px-4 py-4 rounded-lg"
                  style={
                    i % 2 === 0
                      ? { backgroundColor: "rgba(255,255,255,0.02)" }
                      : {}
                  }
                >
                  <span
                    className="text-sm font-medium"
                    style={{ color: "#9CA3AF" }}
                  >
                    {label}
                  </span>
                  <span
                    className="text-xl font-black"
                    style={{ color: "#FFCD00" }}
                  >
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
