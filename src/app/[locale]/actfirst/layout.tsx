import type { Metadata } from "next";
import { Quicksand, Stint_Ultra_Condensed } from "next/font/google";
import { Suspense } from "react";
import ActFirstNav from "@/components/actfirst/ActFirstNav";
import { AF, getActFirstText } from "@/lib/actfirst";
import "./actfirst.css";

const display = Stint_Ultra_Condensed({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--af-font-display" });
const body = Quicksand({ subsets: ["latin", "latin-ext"], variable: "--af-font-body" });

export const metadata: Metadata = {
  title: { default: "ActFIRST", template: "%s | ActFIRST" },
  description: "Small Actions, United Impact! An SPARC 5665 initiative.",
  icons: { icon: "/actfirst/logo.png", apple: "/actfirst/logo.png" },
};

export default async function ActFirstLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const text = await getActFirstText(locale);
  const vars = Object.fromEntries(
    Object.entries(AF).map(([k, v]) => [`--af-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}`, v]),
  ) as React.CSSProperties;

  return (
    // -mt-16 cancels the parent <main>'s pt-16; our own nav is also 64px tall.
    // lang drives locale-aware uppercasing (Turkish i → İ, not I).
    <div lang={locale} className={`af-root ${display.variable} ${body.variable} -mt-16 pt-16`} style={vars}>
      <Suspense>
        <ActFirstNav joinUrl={text.join_url} />
      </Suspense>
      {children}
      <footer className="border-t border-[var(--af-line)] mt-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 grid gap-6 sm:grid-cols-3 items-center text-sm">
          <a href={text.instagram_url} target="_blank" rel="noopener noreferrer" className="af-link">
            @actfirstofficial
          </a>
          <p className="af-display text-3xl text-center text-[var(--af-forest)]">#ACTFIRST</p>
          <a href={`/${locale}`} className="af-link sm:text-right">
            SPARC 5665 →
          </a>
        </div>
      </footer>
    </div>
  );
}
