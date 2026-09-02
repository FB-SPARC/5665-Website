import PublicationsPage, {
  publicationMetadata,
} from "@/components/weekly/PublicationsPage";
import type { Metadata } from "next";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return publicationMetadata("weekly", locale);
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  return <PublicationsPage kind="weekly" locale={locale} />;
}
