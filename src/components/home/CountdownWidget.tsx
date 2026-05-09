'use client'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import type { Countdown } from '@/types'

interface Props {
  countdown: Countdown
  locale: string
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(targetDate: string): TimeLeft | null {
  const diff = new Date(targetDate).getTime() - Date.now()
  if (diff <= 0) return null
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export default function CountdownWidget({ countdown, locale }: Props) {
  const t = useTranslations('countdown')
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() =>
    getTimeLeft(countdown.target_date)
  )

  useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft(getTimeLeft(countdown.target_date))
    }, 1000)
    return () => clearInterval(id)
  }, [countdown.target_date])

  const title = locale === 'tr' ? countdown.title_tr : countdown.title_en

  return (
    <section
      className="w-full py-12 px-4"
      style={{
        backgroundColor: '#111827',
        borderLeft: '4px solid #FFCD00',
      }}
    >
      <div className="max-w-4xl mx-auto">
        <p
          className="text-sm font-semibold tracking-[0.25em] uppercase mb-2"
          style={{ color: '#FFCD00' }}
        >
          Countdown
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">{title}</h2>

        {timeLeft === null ? (
          <p className="text-xl font-semibold" style={{ color: '#FFCD00' }}>
            Event has started!
          </p>
        ) : (
          <div className="flex flex-wrap gap-4 md:gap-8">
            {(
              [
                { label: t('days'), value: timeLeft.days },
                { label: t('hours'), value: timeLeft.hours },
                { label: t('minutes'), value: timeLeft.minutes },
                { label: t('seconds'), value: timeLeft.seconds },
              ] as { label: string; value: number }[]
            ).map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center min-w-[72px]">
                <span
                  className="text-5xl md:text-6xl font-black tabular-nums leading-none"
                  style={{ color: '#FFCD00' }}
                >
                  {pad(value)}
                </span>
                <span
                  className="text-xs font-semibold tracking-widest uppercase mt-2"
                  style={{ color: '#9CA3AF' }}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
