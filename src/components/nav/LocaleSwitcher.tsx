'use client'
import { useLocale } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { useTransition } from 'react'

export default function LocaleSwitcher() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  function switchLocale(next: string) {
    startTransition(() => {
      router.replace(pathname, { locale: next as 'en' | 'tr' })
    })
  }

  return (
    <div className="flex items-center gap-1 text-sm font-medium">
      <button
        onClick={() => switchLocale('en')}
        className={`px-2 py-1 rounded transition-colors ${
          locale === 'en'
            ? 'font-bold'
            : 'hover:text-white'
        }`}
        style={locale === 'en' ? { color: '#FFCD00' } : { color: '#9CA3AF' }}
        disabled={isPending}
        aria-label="Switch to English"
      >
        EN
      </button>
      <span style={{ color: '#9CA3AF' }}>|</span>
      <button
        onClick={() => switchLocale('tr')}
        className={`px-2 py-1 rounded transition-colors ${
          locale === 'tr'
            ? 'font-bold'
            : 'hover:text-white'
        }`}
        style={locale === 'tr' ? { color: '#FFCD00' } : { color: '#9CA3AF' }}
        disabled={isPending}
        aria-label="Switch to Turkish"
      >
        TR
      </button>
    </div>
  )
}
