import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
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
  return {
    title: `${t("title")} — SPARC 5665`,
    description:
      locale === "tr"
        ? "SPARC 5665 FRC Takımını destekleyen sponsorlarımıza göz atın."
        : "Meet the sponsors supporting SPARC 5665 FRC Robotics Team.",
  };
}

const TIER_ORDER: Sponsor["tier"][] = ["title", "gold", "silver", "bronze"];

function TierBadgeStyle(tier: Sponsor["tier"]) {
  switch (tier) {
    case "title":
      return { color: "#fff", backgroundColor: "#003399" };
    case "gold":
      return { color: "#0A0F1E", backgroundColor: "#FFCD00" };
    case "silver":
      return { color: "#0A0F1E", backgroundColor: "#C0C0C0" };
    case "bronze":
      return { color: "#fff", backgroundColor: "#CD7F32" };
  }
}

function SponsorLogo({ sponsor }: { sponsor: Sponsor }) {
  const card = (
    <div
      className="rounded-2xl overflow-hidden flex items-center justify-center p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
      style={{
        backgroundColor: "#111827",
        border: "1px solid rgba(255,255,255,0.06)",
        minHeight: "120px",
      }}
    >
      {sponsor.logo_url ? (
        <div className="relative w-full h-16">
          <Image
            src={sponsor.logo_url}
            alt={sponsor.name}
            fill
            className="object-contain"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        </div>
      ) : (
        <span
          className="text-base font-semibold text-center"
          style={{ color: "#9CA3AF" }}
        >
          {sponsor.name}
        </span>
      )}
    </div>
  );

  if (sponsor.website_url) {
    return (
      <a
        href={sponsor.website_url}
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
    { title: [], gold: [], silver: [], bronze: [] },
  );

  const tierLabels: Record<Sponsor["tier"], string> = {
    title: t("tier_title"),
    gold: t("tier_gold"),
    silver: t("tier_silver"),
    bronze: t("tier_bronze"),
  };

  const tierColCount: Record<Sponsor["tier"], string> = {
    title: "grid-cols-1 sm:grid-cols-2 max-w-2xl",
    gold: "grid-cols-2 sm:grid-cols-3",
    silver: "grid-cols-2 sm:grid-cols-4",
    bronze: "grid-cols-2 sm:grid-cols-4 lg:grid-cols-5",
  };

  const activeTiers = TIER_ORDER.filter((tier) => grouped[tier].length > 0);

  return (
    <div
      style={{ backgroundColor: "#0A0F1E", color: "#fff", minHeight: "100vh" }}
    >
      {/* Hero */}
      <section
        className="relative flex items-end pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
        style={{ minHeight: "35vh" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(0,51,153,0.3) 0%, transparent 70%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto w-full">
          <AnimateOnScroll>
            <div
              className="w-16 h-1 rounded-full mb-6"
              style={{ backgroundColor: "#FFCD00" }}
            />
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none">
              {t("title")}
            </h1>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Tiers */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-20">
        {activeTiers.length > 0 ? (
          activeTiers.map((tier) => (
            <section key={tier}>
              <AnimateOnScroll>
                <div className="flex items-center gap-4 mb-10">
                  <div
                    className="w-8 h-1 rounded-full"
                    style={{ backgroundColor: "#FFCD00" }}
                  />
                  <h2 className="text-2xl sm:text-3xl font-extrabold">
                    {tierLabels[tier]}
                  </h2>
                  <span
                    className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
                    style={TierBadgeStyle(tier)}
                  >
                    {tier}
                  </span>
                </div>
              </AnimateOnScroll>
              <div className={`grid ${tierColCount[tier]} gap-5`}>
                {grouped[tier].map((sponsor, i) => (
                  <AnimateOnScroll key={sponsor.id} delay={i * 0.06}>
                    <SponsorLogo sponsor={sponsor} />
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
                backgroundColor: "#111827",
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
                <h2 className="text-3xl sm:text-4xl font-extrabold">
                  {ctaTitle}
                </h2>
                <p className="text-base leading-7" style={{ color: "#9CA3AF" }}>
                  {ctaBody}
                </p>
              </div>
              <Link
                href="/contact"
                className="relative z-10 flex-shrink-0 inline-flex items-center gap-2 px-8 py-4 rounded-full text-base font-bold transition-all duration-300 hover:scale-105"
                style={{ backgroundColor: "#FFCD00", color: "#0A0F1E" }}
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
