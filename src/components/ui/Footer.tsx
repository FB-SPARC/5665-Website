import { getTranslations } from "next-intl/server";
import Link from "next/link";
import Image from "next/image";
import { safeExternalHref } from "@/lib/safe-href";

const LOGO_URL = "/images/sparc-logo.png";

interface Props {
  instagram?: string;
  youtube?: string;
  twitter?: string;
  locale: string;
}

const CURRENT_YEAR = new Date().getFullYear();

const NAV_LINKS = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "team", href: "/team" },
  { key: "projects", href: "/projects" },
  { key: "robots", href: "/robots" },
  { key: "awards", href: "/awards" },
  { key: "weekly", href: "/weekly" },
  { key: "magazines", href: "/magazines" },
  { key: "books", href: "/books" },
  { key: "manuals", href: "/manuals" },
  { key: "sponsors", href: "/sponsors" },
  { key: "resources", href: "/resources" },
  { key: "contact", href: "/contact" },
] as const;

function InstagramIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default async function Footer({
  instagram,
  youtube,
  twitter,
  locale,
}: Props) {
  const t = await getTranslations({ locale, namespace: "nav" });
  const tFooter = await getTranslations({ locale, namespace: "footer" });

  const socials = [
    {
      href: safeExternalHref(instagram),
      label: "Instagram",
      Icon: InstagramIcon,
    },
    { href: safeExternalHref(youtube), label: "YouTube", Icon: YouTubeIcon },
    { href: safeExternalHref(twitter), label: "X / Twitter", Icon: XIcon },
  ].filter(
    (s): s is { href: string; label: string; Icon: typeof InstagramIcon } =>
      Boolean(s.href),
  );

  const halfLen = Math.ceil(NAV_LINKS.length / 2);
  const navCol1 = NAV_LINKS.slice(0, halfLen);
  const navCol2 = NAV_LINKS.slice(halfLen);

  return (
    <footer
      style={{
        backgroundColor: "#060B14",
        borderTop: "1px solid rgba(255, 205, 0, 0.2)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="flex flex-col gap-4">
            <Image
              src={LOGO_URL}
              alt="SPARC 5665"
              width={60}
              height={46}
              className="object-contain"
            />
            <p className="text-sm leading-relaxed" style={{ color: "#9CA3AF" }}>
              Fenerbahçe Sönmez SPARC Robotics
            </p>
            <p className="text-xs font-semibold" style={{ color: "#9CA3AF" }}>
              Team 5665 · İstanbul, Turkey
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <p
              className="text-xs font-bold uppercase tracking-[0.2em] mb-2"
              style={{ color: "#FFCD00" }}
            >
              Navigation
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2">
              {navCol1.map(({ key, href }) => (
                <Link
                  key={key}
                  href={href === "/" ? `/${locale}` : `/${locale}${href}`}
                  className="text-sm transition-colors duration-200 hover:text-white"
                  style={{ color: "#9CA3AF" }}
                >
                  {t(key)}
                </Link>
              ))}
              {navCol2.map(({ key, href }) => (
                <Link
                  key={key}
                  href={href === "/" ? `/${locale}` : `/${locale}${href}`}
                  className="text-sm transition-colors duration-200 hover:text-white"
                  style={{ color: "#9CA3AF" }}
                >
                  {t(key)}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <p
              className="text-xs font-bold uppercase tracking-[0.2em] mb-2"
              style={{ color: "#FFCD00" }}
            >
              Follow Us
            </p>
            {socials.length > 0 ? (
              <div className="flex flex-col gap-3">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 group w-fit"
                  >
                    <span className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-200 bg-white/5 border border-white/10 text-gray-400 group-hover:bg-yellow-400/12 group-hover:text-yellow-400 group-hover:border-yellow-300/35">
                      <Icon />
                    </span>
                    <span
                      className="text-sm transition-colors duration-200 group-hover:text-white"
                      style={{ color: "#9CA3AF" }}
                    >
                      {label}
                    </span>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm" style={{ color: "#9CA3AF" }}>
                Coming soon
              </p>
            )}
          </div>
        </div>

        <div
          className="mt-12 pt-6 text-center text-xs"
          style={{
            borderTop: "1px solid rgba(255, 255, 255, 0.06)",
            color: "#9CA3AF",
          }}
        >
          <p>
            &copy; {CURRENT_YEAR} {tFooter("team")}. {tFooter("rights")}
          </p>
        </div>
      </div>
    </footer>
  );
}
