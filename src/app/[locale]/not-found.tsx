import { getLocale } from "next-intl/server";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 – Page Not Found",
};

const LINKS = [
  { href: "/",         label: "Home" },
  { href: "/about",    label: "About" },
  { href: "/team",     label: "Team" },
  { href: "/projects", label: "Projects" },
  { href: "/robots",   label: "Robots" },
  { href: "/awards",   label: "Awards" },
  { href: "/contact",  label: "Contact" },
];

export default async function LocaleNotFound() {
  const locale = await getLocale();

  const heading = locale === "tr" ? "Sayfa Bulunamadı" : "Page Not Found";
  const body =
    locale === "tr"
      ? "Aradığınız sayfa mevcut değil ya da taşındı."
      : "The page you're looking for doesn't exist or has been moved.";
  const backLabel = locale === "tr" ? "Ana Sayfaya Dön" : "Back to Home";

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-24 text-center">
      {/* Big 404 */}
      <p
        className="text-[8rem] sm:text-[12rem] font-bold leading-none select-none"
        style={{ color: "transparent", WebkitTextStroke: "2px #FFCD00", opacity: 0.18 }}
        aria-hidden
      >
        404
      </p>

      <div className="-mt-8 sm:-mt-12 relative z-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">{heading}</h1>
        <p className="text-gray-500 max-w-md mx-auto mb-8">{body}</p>

        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white"
          style={{ backgroundColor: "#FFCD00", color: "#111" }}
        >
          ← {backLabel}
        </Link>
      </div>

      {/* Quick nav */}
      <div className="mt-16 flex flex-wrap justify-center gap-x-6 gap-y-2">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={`/${locale}${href}`}
            className="text-sm text-gray-400 hover:text-gray-700 transition-colors"
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
