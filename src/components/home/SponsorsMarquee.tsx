import SponsorImage from "@/components/ui/SponsorImage";
import { safeExternalHref } from "@/lib/safe-href";
import type { Sponsor } from "@/types";

interface Props {
  sponsors: Sponsor[];
  sponsorsTitle: string;
}

function SponsorItem({ sponsor }: { sponsor: Sponsor }) {
  const inner = (
    <div
      className="flex flex-col items-center justify-center gap-2.5 px-7 py-5 rounded-xl mx-4 shrink-0 transition-all duration-200 hover:opacity-80"
      style={{
        backgroundColor: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        minWidth: "150px",
      }}
    >
      <div className="w-24 h-10 shrink-0">
        <SponsorImage src={sponsor.logo_url ?? ""} name={sponsor.name} sizes="96px" />
      </div>
      <span
        className="text-xs font-medium text-center truncate max-w-32.5"
        style={{ color: "#9CA3AF" }}
      >
        {sponsor.name}
      </span>
    </div>
  );

  const href = safeExternalHref(sponsor.website_url);
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return inner;
}

const SectionHeader = ({ title }: { title: string }) => (
  <div className="mb-10">
    <h2 className="display-title text-xl font-black text-white">{title}</h2>
  </div>
);

export default async function SponsorsMarquee({ sponsors, sponsorsTitle }: Props) {
  if (sponsors.length === 0) return null;

  // Static centered layout for a small number of sponsors
  if (sponsors.length < 4) {
    return (
      <section className="w-full py-20 section-mid section-shell">
        <div className="max-w-6xl mx-auto px-4">
          <SectionHeader title={sponsorsTitle} />
          <div className="flex flex-wrap justify-center gap-6">
            {sponsors.map((sponsor) => (
              <SponsorItem key={sponsor.id} sponsor={sponsor} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Marquee for 4+ sponsors — duplicate list so the loop looks full
  const copies = sponsors.length < 8 ? [...sponsors, ...sponsors] : sponsors;
  const doubled = [...copies, ...copies];

  return (
    <section className="w-full py-20 overflow-hidden section-mid section-shell">
      <div className="max-w-6xl mx-auto px-4 mb-12">
        <SectionHeader title={sponsorsTitle} />
      </div>

      <div
        className="relative"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
        }}
      >
        <div className="flex animate-marquee" style={{ width: "max-content" }}>
          {doubled.map((sponsor, i) => (
            <SponsorItem key={`${sponsor.id}-${i}`} sponsor={sponsor} />
          ))}
        </div>
      </div>
    </section>
  );
}
