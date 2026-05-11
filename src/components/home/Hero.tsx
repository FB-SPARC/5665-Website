'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'

const HERO_IMAGE = 'https://sparc5665.com/wp-content/uploads/2025/02/9021A39C-2367-47A0-99DC-0DFEEFEB4430.jpg'

interface Props {
  tagline: string
}

export default function Hero({ tagline }: Props) {
  const imgRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = imgRef.current
    if (!el) return
    const onScroll = () => {
      const y = window.scrollY * 0.35
      el.style.transform = `translateY(${y}px)`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Parallax background */}
      <div ref={imgRef} className="absolute inset-0 scale-110 will-change-transform">
        <Image
          src={HERO_IMAGE}
          alt="SPARC 5665 Team"
          fill
          className="object-cover object-top"
          priority
          sizes="100vw"
        />
        {/* Subtle overlay so text stays readable */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(7,11,21,0.45) 0%, rgba(10,15,30,0.35) 50%, rgba(7,11,21,0.75) 100%)',
          }}
        />
      </div>

      {/* Yellow glow behind text */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 40% at 50% 45%, rgba(255,205,0,0.1) 0%, transparent 70%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-6xl mx-auto">
        <p
          className="display-eyebrow reveal-up text-sm md:text-base font-semibold mb-6 tracking-[0.3em]"
          style={{ color: '#FFCD00', animationDelay: '0ms' }}
        >
          FRC Team 5665
        </p>

        <h1
          className="reveal-up font-black uppercase leading-none tracking-tight mb-6"
          style={{
            fontFamily: 'var(--font-oswald), Impact, sans-serif',
            fontSize: 'clamp(2.8rem, 9vw, 9rem)',
            animationDelay: '80ms',
          }}
        >
          <span className="text-white">FENERBAHÇE DOĞUŞ</span>
          <br />
          <span style={{ color: '#FFCD00' }}>SPARC</span>
          <span className="text-white"> 5665</span>
        </h1>

        <div
          className="reveal-up mx-auto mb-6"
          style={{
            width: '80px',
            height: '3px',
            backgroundColor: '#FFCD00',
            borderRadius: '2px',
            animationDelay: '160ms',
          }}
        />

        <p
          className="reveal-up text-base md:text-xl font-light max-w-2xl mx-auto"
          style={{ color: '#D4DAE7', animationDelay: '220ms' }}
        >
          {tagline}
        </p>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        style={{ animation: 'hero-float 1.8s ease-in-out infinite' }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFCD00"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>

      {/* Yellow bottom line */}
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{ height: '2px', backgroundColor: '#FFCD00', opacity: 0.5 }}
      />
    </section>
  )
}
