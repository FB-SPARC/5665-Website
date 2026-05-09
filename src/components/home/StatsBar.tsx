'use client'
import { useRef, useEffect, useState } from 'react'
import { useInView } from 'framer-motion'
import { useTranslations } from 'next-intl'

interface Stat {
  value: number
  suffix: string
  labelKey: 'stats_awards' | 'stats_robots' | 'stats_graduates' | 'stats_members'
}

const STATS: Stat[] = [
  { value: 26, suffix: '', labelKey: 'stats_awards' },
  { value: 19, suffix: '', labelKey: 'stats_robots' },
  { value: 100, suffix: '+', labelKey: 'stats_graduates' },
  { value: 94, suffix: '', labelKey: 'stats_members' },
]

function CountUp({ target, suffix, active }: { target: number; suffix: string; active: boolean }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!active) return
    let start = 0
    const duration = 1500
    const step = 16
    const increment = target / (duration / step)
    const id = setInterval(() => {
      start += increment
      if (start >= target) {
        setCount(target)
        clearInterval(id)
      } else {
        setCount(Math.floor(start))
      }
    }, step)
    return () => clearInterval(id)
  }, [active, target])

  return (
    <span className="tabular-nums">
      {count}
      {suffix}
    </span>
  )
}

export default function StatsBar() {
  const t = useTranslations('home')
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section
      ref={ref}
      className="w-full py-16 px-4"
      style={{ backgroundColor: '#0A0F1E' }}
    >
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
        {STATS.map((stat) => (
          <div
            key={stat.labelKey}
            className="flex flex-col items-center text-center"
          >
            <span
              className="text-5xl md:text-6xl font-black leading-none mb-3"
              style={{ color: '#FFCD00' }}
            >
              <CountUp target={stat.value} suffix={stat.suffix} active={isInView} />
            </span>
            <span className="text-sm md:text-base font-semibold text-white tracking-wide uppercase">
              {t(stat.labelKey)}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
