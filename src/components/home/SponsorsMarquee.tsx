'use client'
import Image from 'next/image'
import type { Sponsor } from '@/types'
import { useTranslations } from 'next-intl'

interface Props {
  sponsors: Sponsor[]
}

function SponsorItem({ sponsor }: { sponsor: Sponsor }) {
  const inner = (
    <div
      className="flex flex-col items-center justify-center gap-2 px-8 py-4 rounded-xl mx-4 flex-shrink-0 transition-opacity duration-200 hover:opacity-80"
      style={{
        backgroundColor: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        minWidth: '140px',
      }}
    >
      {sponsor.logo_url ? (
        <div className="relative w-24 h-10 flex-shrink-0">
          <Image
            src={sponsor.logo_url}
            alt={sponsor.name}
            fill
            className="object-contain"
            sizes="96px"
          />
        </div>
      ) : (
        <div
          className="w-24 h-10 rounded flex items-center justify-center text-xs font-bold"
          style={{ backgroundColor: '#003399', color: '#FFCD00' }}
        >
          {sponsor.name.slice(0, 2).toUpperCase()}
        </div>
      )}
      <span className="text-xs font-medium text-center truncate max-w-[120px]" style={{ color: '#9CA3AF' }}>
        {sponsor.name}
      </span>
    </div>
  )

  if (sponsor.website_url) {
    return (
      <a href={sponsor.website_url} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    )
  }
  return inner
}

export default function SponsorsMarquee({ sponsors }: Props) {
  const t = useTranslations('home')

  if (sponsors.length === 0) return null

  // Duplicate for seamless loop
  const doubled = [...sponsors, ...sponsors]

  return (
    <section
      className="w-full py-16 overflow-hidden"
      style={{ backgroundColor: '#111827' }}
    >
      <div className="max-w-6xl mx-auto px-4 mb-10 text-center">
        <p
          className="text-sm font-semibold tracking-[0.25em] uppercase mb-2"
          style={{ color: '#FFCD00' }}
        >
          Partners
        </p>
        <h2 className="text-2xl md:text-3xl font-black text-white">
          {t('sponsors_title')}
        </h2>
      </div>

      <div
        className="relative"
        style={{
          maskImage:
            'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
        }}
      >
        <div className="flex animate-marquee" style={{ width: 'max-content' }}>
          {doubled.map((sponsor, i) => (
            <SponsorItem key={`${sponsor.id}-${i}`} sponsor={sponsor} />
          ))}
        </div>
      </div>
    </section>
  )
}
