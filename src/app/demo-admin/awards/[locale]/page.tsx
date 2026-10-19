import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import AwardDemoAdmin from "@/components/awards-demo/AwardDemoAdmin";
import { DemoProvider } from "@/components/awards-demo/DemoProvider";

export const metadata: Metadata = { title: "Awards admin demo", robots: { index: false, follow: false } };

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "tr" }];
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "tr") notFound();
  return <Suspense><AdminShell preview={{ awardsHref: `/demo-admin/awards/${locale}`, publicHref: `/${locale}/demo/awards` }}>
    <DemoProvider><AwardDemoAdmin locale={locale} /></DemoProvider>
  </AdminShell></Suspense>;
}
