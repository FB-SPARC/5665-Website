import { setRequestLocale } from "next-intl/server";
import AwardDemoGallery from "@/components/awards-demo/AwardDemoGallery";
export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <AwardDemoGallery locale={locale} id={id} />;
}
