import { setRequestLocale } from "next-intl/server";
import AwardDemoIndex from "@/components/awards-demo/AwardDemoIndex";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AwardDemoIndex locale={locale} />;
}
