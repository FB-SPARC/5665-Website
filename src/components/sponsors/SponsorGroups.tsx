import SponsorImage from "@/components/ui/SponsorImage";
import { safeExternalHref } from "@/lib/safe-href";
import { normalizeSponsorTier, SPONSOR_TIERS } from "@/lib/sponsors";
import type { SponsorTier } from "@/lib/sponsors";
import type { Sponsor } from "@/types";

interface Props {
  sponsors: Sponsor[];
  labels: Record<SponsorTier, string>;
  headingLevel?: 2 | 3;
}

function SponsorLogo({ sponsor, tier }: { sponsor: Sponsor; tier: SponsorTier }) {
  const isMain = tier === "main";
  const href = safeExternalHref(sponsor.website_url);
  const card = (
    <div
      className={`h-full rounded-2xl overflow-hidden flex flex-col items-center justify-center gap-3 p-6 ${isMain ? "min-h-[188px]" : "min-h-[124px]"} ${href ? "transition-opacity duration-200 hover:opacity-80" : ""}`}
      style={{
        backgroundColor: "#1b2d4a",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div className={`w-full shrink-0 mx-auto ${isMain ? "h-28 max-w-[280px]" : "h-12 max-w-[160px]"}`}>
        <SponsorImage
          src={sponsor.logo_url ?? ""}
          name={sponsor.name}
          sizes={isMain ? "(max-width: 640px) 80vw, 280px" : "(max-width: 640px) 35vw, 160px"}
        />
      </div>
      <span className="text-xs font-medium text-center break-words max-w-full" style={{ color: "#B9C6DA" }}>
        {sponsor.name}
      </span>
    </div>
  );

  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFCD00]"
    >
      {card}
    </a>
  ) : card;
}

export default function SponsorGroups({ sponsors, labels, headingLevel = 2 }: Props) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <div className="space-y-20">
      {SPONSOR_TIERS.map((tier) => {
        const group = sponsors.filter((sponsor) => sponsor.is_active && normalizeSponsorTier(sponsor.tier) === tier);
        if (group.length === 0) return null;
        return (
          <section key={tier} aria-label={labels[tier]}>
            <div className="flex items-center gap-4 mb-10">
              <div className="w-8 h-1 rounded-full bg-[#FFCD00] shrink-0" aria-hidden="true" />
              <Heading className={`display-title font-black ${tier === "main" ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}>
                {labels[tier]}
              </Heading>
            </div>
            <div className={`grid gap-5 ${tier === "main" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-5"}`}>
              {group.map((sponsor) => (
                <SponsorLogo key={sponsor.id} sponsor={sponsor} tier={tier} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
