import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase-public";
import type { Award, Countdown, Project, Sponsor, SiteSetting } from "@/types";
import Hero from "@/components/home/Hero";
import CountdownWidget from "@/components/home/CountdownWidget";
import StatsBar from "@/components/home/StatsBar";
import AboutTeaser from "@/components/home/AboutTeaser";
import AwardsSection from "@/components/home/AwardsSection";
import ProjectsTeaser from "@/components/home/ProjectsTeaser";
import SponsorsSection from "@/components/home/SponsorsSection";

async function getHomeData() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const [countdownRes, projectsRes, sponsorsRes, settingsRes, awardsRes] =
    await Promise.all([
      supabase
        .from("countdown")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("projects")
        .select("*")
        .eq("is_active", true)
        .order("display_order")
        .limit(6),
      supabase
        .from("sponsors")
        .select("*")
        .eq("is_active", true)
        .order("display_order"),
      supabase
        .from("site_settings")
        .select("key, value_en, value_tr")
        .in("key", [
          "about_body",
          "about_founded",
          "about_member_count",
          "about_award_count",
          "about_graduate_count",
        ]),
      supabase
        .from("awards")
        .select("*")
        .eq("is_active", true)
        .not("home_order", "is", null)
        .order("home_order")
        .limit(6),
    ]);
  return {
    countdown: countdownRes.data as Countdown | null,
    projects: (projectsRes.data ?? []) as Project[],
    sponsors: (sponsorsRes.data ?? []) as Sponsor[],
    settings: (settingsRes.data ?? []) as SiteSetting[],
    awards: (awardsRes.data ?? []) as Award[],
  };
}

async function HomeDynamic({ locale }: { locale: string }) {
  const [t, sponsorT, { countdown, projects, sponsors, settings, awards }] =
    await Promise.all([
      getTranslations({ locale, namespace: "home" }),
      getTranslations({ locale, namespace: "sponsors" }),
      getHomeData(),
    ]);

  function getSetting(key: string): string {
    const row = settings.find((s) => s.key === key);
    if (!row) return "";
    return (locale === "tr" ? row.value_tr : row.value_en) ?? "";
  }

  const aboutBody =
    getSetting("about_body") ||
    (locale === "tr"
      ? "SPARC 5665, İstanbul merkezli bir FIRST Robotics Competition takımıdır. Teknoloji, liderlik ve iş birliğini bir araya getirerek öğrencilere dünya standartlarında deneyim sunuyoruz."
      : "SPARC 5665 is an Istanbul-based FIRST Robotics Competition team. We bring together technology, leadership, and collaboration to provide students with world-class experience.");

  const aboutStats = [
    {
      label: locale === "tr" ? "Kuruluş" : "Founded",
      value: getSetting("about_founded") || "2015",
    },
    {
      label: locale === "tr" ? "Aktif Üye" : "Active Members",
      value: getSetting("about_member_count") || "94",
    },
    {
      label: locale === "tr" ? "Ödül" : "Awards",
      value: getSetting("about_award_count") || "26",
    },
    {
      label: locale === "tr" ? "Mezun" : "Alumni in STEM",
      value: getSetting("about_graduate_count") || "100+",
    },
  ];

  return (
    <>
      {countdown && <CountdownWidget countdown={countdown} locale={locale} />}
      <AwardsSection
        awards={awards}
        locale={locale}
        viewAllLabel={t("awards_view_all")}
      />
      <AboutTeaser
        title={t("about_teaser_title")}
        body={aboutBody}
        stats={aboutStats}
      />
      <ProjectsTeaser
        projects={projects}
        locale={locale}
        viewAllLabel={t("projects_view_all")}
      />
      <SponsorsSection
        sponsors={sponsors}
        sponsorsTitle={t("sponsors_title")}
        labels={{ main: sponsorT("tier_main"), supporting: sponsorT("tier_supporting") }}
      />
    </>
  );
}

async function getHeroSettings() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("site_settings")
    .select("key, value_en, value_tr")
    .in("key", ["hero_tagline_en", "hero_tagline_tr", "hero_image_url"]);
  return (data ?? []) as {
    key: string;
    value_en: string | null;
    value_tr: string | null;
  }[];
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const heroSettings = await getHeroSettings();

  function getHeroSetting(key: string): string {
    const row = heroSettings.find((s) => s.key === key);
    if (!row) return "";
    return row.value_en ?? "";
  }

  const taglineKey = locale === "tr" ? "hero_tagline_tr" : "hero_tagline_en";
  const taglineFallback =
    locale === "tr"
      ? "Geleceğin mühendislerini yetiştiren bir robotik takımı."
      : "A robotics team inspiring the next generation of engineers.";
  const tagline = getHeroSetting(taglineKey) || taglineFallback;
  const imageSrc = getHeroSetting("hero_image_url") || "/images/hero-bg.jpg";

  return (
    <>
      <Hero tagline={tagline} imageSrc={imageSrc} />
      <StatsBar locale={locale} />
      <Suspense fallback={<div className="min-h-[40vh]" />}>
        <HomeDynamic locale={locale} />
      </Suspense>
    </>
  );
}
