import type { Metadata } from "next";
import { Manrope, Oswald } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SPARC 5665 – FRC Robotics Team",
    template: "%s | SPARC 5665",
  },
  description:
    "Fenerbahçe Doğuş SPARC Robotics – FRC Team 5665. Inspiring the next generation of engineers through robotics competition and STEM education.",
  metadataBase: new URL("https://sparc5665.com"),
  icons: {
    icon: "/images/sparc-logo.png",
    apple: "/images/sparc-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${oswald.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
