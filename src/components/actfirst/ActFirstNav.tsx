"use client";

import { useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const LINKS = [
  { href: "/actfirst", en: "Home", tr: "Ana Sayfa" },
  { href: "/actfirst#about", en: "About", tr: "Hakkında" },
  { href: "/actfirst/projects", en: "Projects", tr: "Projeler" },
  { href: "/actfirst#ambassador", en: "Ambassador 101", tr: "Elçilik 101" },
] as const;

export default function ActFirstNav({ joinUrl }: { joinUrl: string }) {
  const locale = useLocale();
  const pathname = usePathname(); // locale-less, e.g. /actfirst/projects
  const [open, setOpen] = useState(false);
  const label = (l: { en: string; tr: string }) => (locale === "tr" ? l.tr : l.en);
  const active = (href: string) =>
    href === "/actfirst" ? pathname === href : !href.includes("#") && pathname.startsWith(href);
  const other = locale === "tr" ? "en" : "tr";

  return (
    <header className="af-nav fixed inset-x-0 top-0 z-50">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/actfirst" className="shrink-0 rounded-lg bg-white px-2 py-1 ring-1 ring-black/10" aria-label="ActFIRST home">
          <Image src="/actfirst/logo-wide.png" alt="ActFIRST" width={118} height={36} className="h-9 w-auto" priority />
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`af-navlink ${active(l.href) ? "is-active" : ""}`}
            >
              {label(l)}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link href={pathname} locale={other} className="af-navlink uppercase">
            {other}
          </Link>
          {joinUrl && (
            <a href={joinUrl} target="_blank" rel="noopener noreferrer" className="af-btn">
              {locale === "tr" ? "Elçi Ol" : "Become an Ambassador"}
            </a>
          )}
        </div>

        <button
          className="md:hidden p-2 text-[var(--af-forest)]"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-[var(--af-line)] bg-[var(--af-paper)] px-4 pb-5 pt-2 flex flex-col">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`af-navlink py-3 ${active(l.href) ? "is-active" : ""}`}>
              {label(l)}
            </Link>
          ))}
          <Link href={pathname} locale={other} className="af-navlink py-3 uppercase">
            {other === "tr" ? "Türkçe" : "English"}
          </Link>
          {joinUrl && (
            <a href={joinUrl} target="_blank" rel="noopener noreferrer" className="af-btn mt-3 text-center">
              {locale === "tr" ? "Elçi Ol" : "Become an Ambassador"}
            </a>
          )}
        </div>
      )}
    </header>
  );
}
