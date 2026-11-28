"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import LocaleSwitcher from "./LocaleSwitcher";

const LOGO_URL = "/images/sparc-logo.png";

const NAV_LINKS = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "team", href: "/team" },
  { key: "projects", href: "/projects" },
  { key: "awards", href: "/awards" },
  { key: "actfirst", href: "/actfirst" },
  { key: "sponsors", href: "/sponsors" },
  { key: "contact", href: "/contact" },
] as const;

const WORK_LINKS = [
  { key: "robots", href: "/robots" },
  { key: "resources", href: "/resources" },
  { key: "weekly", href: "/weekly" },
  { key: "magazines", href: "/magazines" },
  { key: "books", href: "/books" },
  { key: "manuals", href: "/manuals" },
] as const;

export default function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [workOpen, setWorkOpen] = useState(false);

  function localHref(href: string) {
    return href === "/" ? `/${locale}` : `/${locale}${href}`;
  }

  function isActive(href: string) {
    const lh = localHref(href);
    if (href === "/") return pathname === lh;
    return pathname.startsWith(lh);
  }

  const isWorkActive = WORK_LINKS.some(({ href }) => isActive(href));

  const linkClass =
    "relative px-3 py-2 text-xs font-semibold tracking-[0.15em] uppercase transition-colors duration-200 rounded-md hover:text-white";
  const mobileLinkClass =
    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-widest uppercase transition-colors duration-200";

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
          {/* Logo */}
          <Link
            href={`/${locale}`}
            className="shrink-0 select-none"
            aria-label="SPARC 5665 Home"
          >
            <Image
              src={LOGO_URL}
              alt="SPARC 5665"
              width={48}
              height={37}
              className="object-contain"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {NAV_LINKS.map(({ key, href }) => {
              const active = isActive(href);
              return (
                <Link
                  key={key}
                  href={localHref(href)}
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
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

            {/* Our Work dropdown */}
            <div className="relative group">
              <button
                className={`${linkClass} flex items-center gap-1`}
                style={{ color: isWorkActive ? "#FFCD00" : "#9CA3AF" }}
                aria-haspopup="true"
              >
                {t("our_work")}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-transform duration-200 group-hover:rotate-180"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
                {isWorkActive && (
                  <span
                    className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                    style={{ backgroundColor: "#FFCD00" }}
                  />
                )}
              </button>

              {/* Dropdown panel */}
              <div
                className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-44 rounded-xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 translate-y-1 group-hover:translate-y-0"
                style={{
                  backgroundColor: "rgba(14, 26, 48, 0.98)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(255, 205, 0, 0.15)",
                  boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
                }}
              >
                {WORK_LINKS.map(({ key, href }) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={key}
                      href={localHref(href)}
                      className="flex items-center gap-2.5 px-4 py-3 text-xs font-semibold tracking-[0.12em] uppercase transition-colors duration-150 hover:text-white"
                      style={{
                        color: active ? "#FFCD00" : "#9CA3AF",
                        backgroundColor: active
                          ? "rgba(255,205,0,0.07)"
                          : "transparent",
                      }}
                    >
                      {active && (
                        <span
                          className="w-1 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: "#FFCD00" }}
                        />
                      )}
                      {t(key)}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <LocaleSwitcher />
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="md:hidden flex flex-col justify-center items-center w-10 h-10 gap-1.5 rounded-md focus:outline-none"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {[
              menuOpen ? "translateY(8px) rotate(45deg)" : "none",
              undefined,
              menuOpen ? "translateY(-8px) rotate(-45deg)" : "none",
            ].map((transform, i) =>
              i === 1 ? (
                <span
                  key={i}
                  className="block w-6 h-0.5 rounded-full"
                  style={{
                    backgroundColor: "#FFCD00",
                    opacity: menuOpen ? 0 : 1,
                    transition: "opacity 150ms ease",
                  }}
                />
              ) : (
                <span
                  key={i}
                  className="block w-6 h-0.5 rounded-full"
                  style={{
                    backgroundColor: "#FFCD00",
                    transform: transform ?? "none",
                    transition: "transform 180ms ease",
                  }}
                />
              ),
            )}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className="md:hidden overflow-hidden transition-[max-height,opacity] duration-250"
        style={{
          maxHeight: menuOpen ? "600px" : "0px",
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
                className={mobileLinkClass}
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

          {/* Our Work expandable section */}
          <div>
            <button
              onClick={() => setWorkOpen((v) => !v)}
              className={`w-full ${mobileLinkClass} justify-between`}
              style={{
                color: isWorkActive ? "#FFCD00" : "#9CA3AF",
                backgroundColor: isWorkActive
                  ? "rgba(255, 205, 0, 0.08)"
                  : "transparent",
              }}
            >
              <span className="flex items-center gap-3">
                {isWorkActive && (
                  <span
                    className="w-1 h-4 rounded-full shrink-0"
                    style={{ backgroundColor: "#FFCD00" }}
                  />
                )}
                {t("our_work")}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  transform: workOpen ? "rotate(180deg)" : "none",
                  transition: "transform 200ms ease",
                }}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div
              className="overflow-hidden transition-[max-height] duration-200 pl-4"
              style={{ maxHeight: workOpen || isWorkActive ? "300px" : "0px" }}
            >
              {WORK_LINKS.map(({ key, href }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={key}
                    href={localHref(href)}
                    onClick={() => setMenuOpen(false)}
                    className={mobileLinkClass}
                    style={{
                      color: active ? "#FFCD00" : "#9CA3AF",
                      backgroundColor: active
                        ? "rgba(255, 205, 0, 0.08)"
                        : "transparent",
                      fontSize: "0.75rem",
                    }}
                  >
                    {active && (
                      <span
                        className="w-1 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: "#FFCD00" }}
                      />
                    )}
                    {t(key)}
                  </Link>
                );
              })}
            </div>
          </div>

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
