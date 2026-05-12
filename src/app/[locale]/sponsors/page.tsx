import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { Link } from "@/i18n/navigation";
import SponsorImage from "@/components/ui/SponsorImage";
import { safeExternalHref } from "@/lib/safe-href";
import type { Sponsor } from "@/types";
import type { Metadata } from "next";

async function getSponsors() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("sponsors")
    .select("*")
    .eq("is_active", true)
    .order("display_order");
  return (data ?? []) as Sponsor[];
}

async function getSponsorSettings() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("site_settings")
    .select("key, value_en, value_tr")
    .in("key", ["sponsor_cta_title", "sponsor_cta_body", "contact_email", "sponsor_cta_enabled"]);
  return (data ?? []) as { key: string; value_en: string | null; value_tr: string | null }[];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "sponsors" });
  const title = `${t("title")} — SPARC 5665`;
  const description =
    locale === "tr"
      ? "SPARC 5665 FRC Takımını destekleyen sponsorlarımıza göz atın."
      : "Meet the sponsors supporting SPARC 5665 FRC Robotics Team.";
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
  };
}

const TIER_ORDER: Sponsor["tier"][] = ["featured", "title", "gold", "silver", "bronze"];

const TIER_LOGO_HEIGHT: Record<Sponsor["tier"], string> = {
  featured: "h-28",
  title:    "h-28",
  gold:     "h-16",
  silver:   "h-12",
  bronze:   "h-10",
};

const TIER_LOGO_MAXW: Record<Sponsor["tier"], string> = {
  featured: "max-w-[280px]",
  title:    "max-w-[280px]",
  gold:     "max-w-[180px]",
  silver:   "max-w-[160px]",
  bronze:   "max-w-[140px]",
};

function SponsorLogo({ sponsor, tier }: { sponsor: Sponsor; tier: Sponsor["tier"] }) {
  const card = (
    <div
      className="rounded-2xl overflow-hidden flex flex-col items-center justify-center gap-3 p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
      style={{
        backgroundColor: "#1b2d4a",
        border: "1px solid rgba(255,255,255,0.06)",
        minHeight: "120px",
      }}
    >
      <div className={`w-full ${TIER_LOGO_HEIGHT[tier]} ${TIER_LOGO_MAXW[tier]} mx-auto`}>
        <SponsorImage
          src={sponsor.logo_url ?? ""}
          name={sponsor.name}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
        />
      </div>
      <span className="text-xs font-medium text-center" style={{ color: "#6B7280" }}>
        {sponsor.name}
      </span>
    </div>
  );

  const href = safeExternalHref(sponsor.website_url);
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${sponsor.name} website`}
      >
        {card}
      </a>
    );
  }
  return card;
}

export default async function SponsorsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "sponsors" });

  const [allSponsors, sponsorSettings] = await Promise.all([
    getSponsors(),
    getSponsorSettings(),
  ]);

  function getSetting(key: string): string {
    const row = sponsorSettings.find((s) => s.key === key);
    if (!row) return "";
    return (locale === "tr" ? row.value_tr : row.value_en) ?? "";
  }

  const ctaEnabled = getSetting("sponsor_cta_enabled") !== "false";
  const ctaTitle = getSetting("sponsor_cta_title") || t("become");
  const ctaBody = getSetting("sponsor_cta_body") || t("become_body");

  const grouped = TIER_ORDER.reduce<Record<Sponsor["tier"], Sponsor[]>>(
    (acc, tier) => {
      acc[tier] = allSponsors.filter((s) => s.tier === tier);
      return acc;
    },
    { featured: [], title: [], gold: [], silver: [], bronze: [] },
  );

  // "featured" has no heading label
  const tierLabels: Record<Sponsor["tier"], string | null> = {
    featured: null,
    title: t("tier_title"),
    gold: t("tier_gold"),
    silver: t("tier_silver"),
    bronze: t("tier_bronze"),
  };

  const tierColCount: Record<Sponsor["tier"], string> = {
    featured: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    title:    "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    gold:     "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
    silver:   "grid-cols-2 sm:grid-cols-4 lg:grid-cols-5",
    bronze:   "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6",
  };

  const activeTiers = TIER_ORDER.filter((tier) => grouped[tier].length > 0);

  return (
    <div
      style={{ backgroundColor: "#121f3a", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section
        className="pt-32 pb-14 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto">
          <h1 className="display-title text-4xl sm:text-5xl lg:text-6xl font-black leading-none">
            {t("title")}
          </h1>
        </div>
      </section>

      {/* Tiers */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-20">
        {activeTiers.length > 0 ? (
          activeTiers.map((tier) => (
            <section key={tier}>
              {tierLabels[tier] && (
                <AnimateOnScroll>
                  <div className="flex items-center gap-4 mb-10">
                    <div
                      className="w-8 h-1 rounded-full"
                      style={{ backgroundColor: "#FFCD00" }}
                    />
                    <h2 className="display-title text-2xl sm:text-3xl font-black">
                      {tierLabels[tier]}
                    </h2>
                  </div>
                </AnimateOnScroll>
              )}
              <div className={`grid ${tierColCount[tier]} gap-5`}>
                {grouped[tier].map((sponsor, i) => (
                  <AnimateOnScroll key={sponsor.id} delay={i * 0.06}>
                    <SponsorLogo sponsor={sponsor} tier={tier} />
                  </AnimateOnScroll>
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-4xl"
              style={{ backgroundColor: "rgba(255,205,0,0.1)" }}
            >
              🏆
            </div>
            <p className="text-lg font-medium" style={{ color: "#9CA3AF" }}>
              Sponsor profiles coming soon.
            </p>
          </div>
        )}

        {/* Become a Sponsor CTA */}
        {ctaEnabled && <section>
          <AnimateOnScroll>
            <div
              className="rounded-3xl p-10 sm:p-14 flex flex-col sm:flex-row items-center justify-between gap-8 relative overflow-hidden"
              style={{
                backgroundColor: "#1b2d4a",
                border: "1px solid rgba(255,205,0,0.15)",
              }}
            >
              {/* Accent blob */}
              <div
                className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,205,0,0.08) 0%, transparent 70%)",
                }}
              />
              <div className="flex flex-col gap-3 relative z-10 max-w-lg">
                <h2 className="display-title text-3xl sm:text-4xl font-black">
                  {ctaTitle}
                </h2>
                <p className="text-base leading-7" style={{ color: "#9CA3AF" }}>
                  {ctaBody}
                </p>
              </div>
              <Link
                href="/contact"
                className="relative z-10 flex-shrink-0 inline-flex items-center gap-2 px-8 py-4 rounded-full text-base font-bold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: "#FFCD00", color: "#121f3a" }}
              >
                {locale === "tr" ? "İletişime Geçin" : "Get in Touch"}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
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
        </section>}
      </div>
    </div>
  );
}
