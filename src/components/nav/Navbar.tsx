"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import LocaleSwitcher from "./LocaleSwitcher";

const LOGO_URL = "https://sparc5665.com/wp-content/uploads/2025/02/cropped-FB-SPARC-Logo-114x88.png";

const NAV_LINKS = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "team", href: "/team" },
  { key: "projects", href: "/projects" },
  { key: "robots", href: "/robots" },
  { key: "sponsors", href: "/sponsors" },
  { key: "awards", href: "/awards" },
  { key: "contact", href: "/contact" },
] as const;

export default function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  function localHref(href: string) {
    return href === "/" ? `/${locale}` : `/${locale}${href}`;
  }

  function isActive(href: string) {
    const lh = localHref(href);
    if (href === "/") return pathname === lh;
    return pathname.startsWith(lh);
  }

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        backgroundColor: "rgba(10, 15, 30, 0.92)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255, 205, 0, 0.1)",
      }}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            href={`/${locale}`}
            className="shrink-0 select-none flex items-center gap-2.5"
            aria-label="SPARC 5665 Home"
          >
            <Image
              src={LOGO_URL}
              alt="SPARC 5665"
              width={38}
              height={30}
              className="object-contain"
              priority
            />
            <span
              className="text-lg font-black tracking-tight hidden sm:inline"
              style={{ color: "#FFCD00" }}
            >
              SPARC
            </span>
            <span className="text-lg font-medium text-white hidden sm:inline">5665</span>
          </Link>

          <div className="hidden md:flex items-center gap-0.5">
            {NAV_LINKS.map(({ key, href }) => {
              const active = isActive(href);
              return (
                <Link
                  key={key}
                  href={localHref(href)}
                  onClick={() => setMenuOpen(false)}
                  className="relative px-3 py-2 text-xs font-semibold tracking-[0.15em] uppercase transition-colors duration-200 rounded-md hover:text-white"
                  style={{ color: active ? "#FFCD00" : "#9CA3AF" }}
                >
                  {t(key)}
                  {active && (
                    <span
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                      style={{ backgroundColor: "#FFCD00" }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-4">
            <LocaleSwitcher />
          </div>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="md:hidden flex flex-col justify-center items-center w-10 h-10 gap-1.5 rounded-md focus:outline-none"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <span
              className="block w-6 h-0.5 rounded-full"
              style={{
                backgroundColor: "#FFCD00",
                transform: menuOpen ? "translateY(8px) rotate(45deg)" : "none",
                transition: "transform 180ms ease",
              }}
            />
            <span
              className="block w-6 h-0.5 rounded-full"
              style={{
                backgroundColor: "#FFCD00",
                opacity: menuOpen ? 0 : 1,
                transform: menuOpen ? "scaleX(0)" : "none",
                transition: "opacity 150ms ease, transform 150ms ease",
              }}
            />
            <span
              className="block w-6 h-0.5 rounded-full"
              style={{
                backgroundColor: "#FFCD00",
                transform: menuOpen
                  ? "translateY(-8px) rotate(-45deg)"
                  : "none",
                transition: "transform 180ms ease",
              }}
            />
          </button>
        </div>
      </nav>

      <div
        className="md:hidden overflow-hidden transition-[max-height,opacity] duration-250"
        style={{
          maxHeight: menuOpen ? "520px" : "0px",
          opacity: menuOpen ? 1 : 0,
          backgroundColor: "rgba(10, 15, 30, 0.98)",
          borderTop: menuOpen ? "1px solid rgba(255, 205, 0, 0.08)" : "none",
        }}
      >
        <div className="px-4 pb-5 pt-3 flex flex-col gap-1">
          {NAV_LINKS.map(({ key, href }) => {
            const active = isActive(href);
            return (
              <Link
                key={key}
                href={localHref(href)}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-widest uppercase transition-colors duration-200"
                style={{
                  color: active ? "#FFCD00" : "#9CA3AF",
                  backgroundColor: active
                    ? "rgba(255, 205, 0, 0.08)"
                    : "transparent",
                }}
              >
                {active && (
                  <span
                    className="w-1 h-4 rounded-full shrink-0"
                    style={{ backgroundColor: "#FFCD00" }}
                  />
                )}
                {t(key)}
              </Link>
            );
          })}
          <div
            className="mt-3 pt-3"
            style={{ borderTop: "1px solid rgba(255, 255, 255, 0.07)" }}
          >
            <LocaleSwitcher />
          </div>
        </div>
      </div>
    </header>
  );
}
