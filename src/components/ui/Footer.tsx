import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import LocaleSwitcher from '@/components/nav/LocaleSwitcher'

interface Props {
  instagram?: string
  youtube?: string
  twitter?: string
}

const NAV_LINKS = [
  { key: 'home', href: '/' },
  { key: 'about', href: '/about' },
  { key: 'team', href: '/team' },
  { key: 'projects', href: '/projects' },
  { key: 'robots', href: '/robots' },
  { key: 'sponsors', href: '/sponsors' },
  { key: 'contact', href: '/contact' },
] as const

function InstagramIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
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
  )
}

function YouTubeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export default async function Footer({ instagram, youtube, twitter }: Props) {
  const t = await getTranslations('nav')
  const tFooter = await getTranslations('footer')

  const socials = [
    { href: instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: youtube, label: 'YouTube', Icon: YouTubeIcon },
    { href: twitter, label: 'X / Twitter', Icon: XIcon },
  ].filter((s) => Boolean(s.href))

  const year = new Date().getFullYear()

  return (
    <footer
      style={{ backgroundColor: '#111827', borderTop: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Left — team identity */}
          <div className="flex flex-col gap-3">
            <span
              className="text-2xl font-extrabold tracking-tight"
              style={{ color: '#FFCD00' }}
            >
              SPARC{' '}
              <span className="text-white font-semibold">5665</span>
            </span>
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: '#9CA3AF' }}>
              {tFooter('team')} — inspiring the next generation of engineers through robotics competition and STEM education.
            </p>
          </div>

          {/* Center — nav links */}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#FFCD00' }}>
              Navigation
            </p>
            {NAV_LINKS.map(({ key, href }) => (
              <Link
                key={key}
                href={href}
                className="text-sm transition-colors duration-200 w-fit"
                style={{ color: '#9CA3AF' }}
              >
                <span className="hover:text-white transition-colors">{t(key)}</span>
              </Link>
            ))}
          </div>

          {/* Right — socials + locale switcher */}
          <div className="flex flex-col gap-4">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#FFCD00' }}>
              Follow Us
            </p>
            {socials.length > 0 ? (
              <div className="flex items-center gap-3">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="p-2 rounded-lg transition-colors duration-200"
                    style={{ color: '#9CA3AF', backgroundColor: 'rgba(255,255,255,0.05)' }}
                    onMouseEnter={(e) => {
                      ;(e.currentTarget as HTMLAnchorElement).style.color = '#FFCD00'
                      ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor =
                        'rgba(255,205,0,0.10)'
                    }}
                    onMouseLeave={(e) => {
                      ;(e.currentTarget as HTMLAnchorElement).style.color = '#9CA3AF'
                      ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor =
                        'rgba(255,255,255,0.05)'
                    }}
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm" style={{ color: '#9CA3AF' }}>
                Coming soon
              </p>
            )}
            <div className="mt-1">
              <LocaleSwitcher />
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{
            borderTop: '1px solid rgba(255,255,255,0.06)',
            color: '#9CA3AF',
          }}
        >
          <p>
            &copy; {year} {tFooter('team')}. {tFooter('rights')}
          </p>
          <p className="flex items-center gap-1">
            Made with{' '}
            <span style={{ color: '#FFCD00' }}>&#9829;</span>
            {' '}by SPARC Robotics
          </p>
        </div>
      </div>
    </footer>
  )
}
