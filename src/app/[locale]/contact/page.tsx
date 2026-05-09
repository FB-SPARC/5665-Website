import { getTranslations } from 'next-intl/server'
import { createClient } from '@/lib/supabase-server'
import AnimateOnScroll from '@/components/ui/AnimateOnScroll'
import ContactForm from '@/components/contact/ContactForm'
import type { Metadata } from 'next'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'contact' })
  return {
    title: `${t('title')} — SPARC 5665`,
    description:
      locale === 'tr'
        ? 'SPARC 5665 FRC Takımıyla iletişime geçin.'
        : 'Get in touch with SPARC 5665 FRC Robotics Team.',
  }
}

function InstagramIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

function YouTubeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function EmailIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  )
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations('contact')
  const supabase = await createClient()

  const { data: settings } = await supabase
    .from('site_settings')
    .select('key, value_en, value_tr')
    .in('key', ['contact_email', 'instagram_url', 'youtube_url', 'twitter_url'])

  const get = (key: string) => {
    const row = settings?.find((s: { key: string; value_en: string | null; value_tr: string | null }) => s.key === key)
    return locale === 'tr' ? (row?.value_tr ?? row?.value_en ?? '') : (row?.value_en ?? '')
  }

  const contactEmail = get('contact_email')
  const instagram = get('instagram_url')
  const youtube = get('youtube_url')
  const twitter = get('twitter_url')

  const socials = [
    { href: instagram, label: 'Instagram', Icon: InstagramIcon },
    { href: youtube, label: 'YouTube', Icon: YouTubeIcon },
    { href: twitter, label: 'X / Twitter', Icon: XIcon },
  ].filter((s) => Boolean(s.href))

  return (
    <div style={{ backgroundColor: '#0A0F1E', color: '#fff', minHeight: '100vh' }}>
      {/* Hero */}
      <section
        className="relative flex items-end pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
        style={{ minHeight: '35vh' }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(0,51,153,0.3) 0%, transparent 70%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto w-full">
          <AnimateOnScroll>
            <div
              className="w-16 h-1 rounded-full mb-6"
              style={{ backgroundColor: '#FFCD00' }}
            />
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none">
              {t('title')}
            </h1>
          </AnimateOnScroll>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left — info */}
          <AnimateOnScroll direction="left">
            <div className="flex flex-col gap-10">
              {/* Email */}
              {contactEmail && (
                <div
                  className="rounded-2xl p-7 flex flex-col gap-3"
                  style={{
                    backgroundColor: '#111827',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span style={{ color: '#FFCD00' }}>
                      <EmailIcon />
                    </span>
                    <span className="text-sm font-semibold uppercase tracking-widest" style={{ color: '#9CA3AF' }}>
                      Email
                    </span>
                  </div>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-lg font-semibold text-white hover:underline transition-colors"
                    style={{ wordBreak: 'break-all' }}
                  >
                    {contactEmail}
                  </a>
                </div>
              )}

              {/* Social links */}
              {socials.length > 0 && (
                <div
                  className="rounded-2xl p-7 flex flex-col gap-5"
                  style={{
                    backgroundColor: '#111827',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <p className="text-sm font-semibold uppercase tracking-widest" style={{ color: '#FFCD00' }}>
                    {t('follow')}
                  </p>
                  <div className="flex flex-col gap-4">
                    {socials.map(({ href, label, Icon }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-4 group"
                      >
                        <span
                          className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-colors duration-200"
                          style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#9CA3AF' }}
                        >
                          <Icon />
                        </span>
                        <span
                          className="text-sm font-medium transition-colors duration-200 group-hover:text-white"
                          style={{ color: '#9CA3AF' }}
                        >
                          {label}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Location blurb */}
              <div
                className="rounded-2xl p-7 flex flex-col gap-3"
                style={{
                  backgroundColor: '#111827',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div className="flex items-center gap-3">
                  <span style={{ color: '#FFCD00' }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <span className="text-sm font-semibold uppercase tracking-widest" style={{ color: '#9CA3AF' }}>
                    {locale === 'tr' ? 'Konum' : 'Location'}
                  </span>
                </div>
                <p className="text-base text-white font-medium">Istanbul, Turkey</p>
                <p className="text-sm" style={{ color: '#9CA3AF' }}>
                  Fenerbahçe Doğuş SPARC Robotics — FRC Team 5665
                </p>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Right — form */}
          <AnimateOnScroll direction="right">
            <div
              className="rounded-2xl p-8 sm:p-10"
              style={{
                backgroundColor: '#111827',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <h2 className="text-xl font-extrabold mb-8 text-white">
                {locale === 'tr' ? 'Mesaj Gönderin' : 'Send us a message'}
              </h2>
              <ContactForm />
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </div>
  )
}
