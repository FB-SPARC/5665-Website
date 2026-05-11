import Image from "next/image";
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
      {sponsor.logo_url ? (
        <div className="relative w-24 h-10 shrink-0">
          <Image
            src={sponsor.logo_url}
            alt={sponsor.name}
            fill
            className="object-contain"
            sizes="96px"
          />
        </div>
      ) : (
        <div
          className="w-24 h-10 rounded flex items-center justify-center text-xs font-bold"
          style={{ backgroundColor: "#003399", color: "#FFCD00" }}
        >
          {sponsor.name.slice(0, 2).toUpperCase()}
        </div>
      )}
      <span
        className="text-xs font-medium text-center truncate max-w-32.5"
        style={{ color: "#9CA3AF" }}
      >
        {sponsor.name}
      </span>
    </div>
  );

  if (sponsor.website_url) {
    return (
      <a href={sponsor.website_url} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return inner;
}

export default async function SponsorsMarquee({
  sponsors,
  sponsorsTitle,
}: Props) {
  if (sponsors.length === 0) return null;

  const doubled = [...sponsors, ...sponsors];

  return (
    <section className="w-full py-20 overflow-hidden section-mid section-shell">
      <div className="max-w-6xl mx-auto px-4 mb-12 text-center">
        <p
          className="display-eyebrow text-xs font-bold mb-3"
          style={{ color: "#FFCD00" }}
        >
          Our Sponsors
        </p>
        <div
          className="w-12 h-0.5 mx-auto mb-5 rounded-full"
          style={{ backgroundColor: "#FFCD00" }}
        />
        <h2 className="display-title text-3xl md:text-5xl text-white">
          {sponsorsTitle}
        </h2>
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
