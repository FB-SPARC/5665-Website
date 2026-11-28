import { cacheLife } from "next/cache";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Suspense } from "react";
import Navbar from "@/components/nav/Navbar";
import MainChrome from "@/components/nav/MainChrome";
import Footer from "@/components/ui/Footer";
import AnnouncementBanner from "@/components/home/AnnouncementBanner";
import { createPublicClient } from "@/lib/supabase-public";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

async function getLayoutSettings() {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("site_settings")
    .select("key, value_en, value_tr")
    .in("key", [
      "instagram_url",
      "youtube_url",
      "twitter_url",
      "announcement_enabled",
      "announcement_text",
    ]);
  return (data ?? []) as { key: string; value_en: string | null; value_tr: string | null }[];
}

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "tr" }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "tr")) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = (await import(`../../../messages/${locale}.json`)).default;
  const settings = await getLayoutSettings();

  const get = (key: string): string => {
    const row = settings.find((s) => s.key === key);
    return row?.value_en ?? "";
  };

  const getLocale = (key: string): string => {
    const row = settings.find((s) => s.key === key);
    if (!row) return "";
    return (locale === "tr" ? row.value_tr : row.value_en) ?? "";
  };

  const announcementEnabled = get("announcement_enabled") === "true";
  const announcementText = announcementEnabled ? getLocale("announcement_text") : "";

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Suspense>
      <MainChrome>
        <Suspense>
          <Navbar />
        </Suspense>
        <AnnouncementBanner text={announcementText} />
      </MainChrome>
      </Suspense>
      <main className="flex-1 pt-16">{children}</main>
      <Suspense>
      <MainChrome>
        <Suspense>
          <Footer
            instagram={get("instagram_url")}
            youtube={get("youtube_url")}
            twitter={get("twitter_url")}
            locale={locale}
          />
        </Suspense>
      </MainChrome>
      </Suspense>
      <Analytics />
      <SpeedInsights />
    </NextIntlClientProvider>
  );
}
