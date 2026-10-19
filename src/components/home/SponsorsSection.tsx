import SponsorGroups from "@/components/sponsors/SponsorGroups";
import type { SponsorTier } from "@/lib/sponsors";
import type { Sponsor } from "@/types";

interface Props {
  sponsors: Sponsor[];
  sponsorsTitle: string;
  labels: Record<SponsorTier, string>;
}

export default function SponsorsSection({ sponsors, sponsorsTitle, labels }: Props) {
  if (!sponsors.some((sponsor) => sponsor.is_active)) return null;

  return (
    <section id="sponsors" className="w-full py-20 section-mid section-shell scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="display-title text-xl font-black text-white mb-12">{sponsorsTitle}</h2>
        <SponsorGroups sponsors={sponsors} labels={labels} headingLevel={3} />
      </div>
    </section>
  );
}
