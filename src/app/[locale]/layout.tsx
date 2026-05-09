import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import Navbar from '@/components/nav/Navbar'
import Footer from '@/components/ui/Footer'
import { createClient } from '@/lib/supabase-server'

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!routing.locales.includes(locale as 'en' | 'tr')) {
    notFound()
  }

  const messages = await getMessages()
  const supabase = await createClient()

  const { data: settings } = await supabase
    .from('site_settings')
    .select('key, value_en, value_tr')
    .in('key', ['instagram_url', 'youtube_url', 'twitter_url'])

  const get = (key: string): string => {
    const row = settings?.find((s: { key: string; value_en: string; value_tr: string }) => s.key === key)
    return row?.value_en ?? ''
  }

  return (
    <html
      lang={locale}
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider messages={messages}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer
            instagram={get('instagram_url')}
            youtube={get('youtube_url')}
            twitter={get('twitter_url')}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
