'use client'

import { useState, useEffect, type ReactNode } from 'react'
import { safeExternalHref } from '@/lib/safe-href'

interface Props {
  text: string
}

// Supports [link text](url) and **bold**
function parseInline(text: string): ReactNode[] {
  const TOKEN = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g
  const parts = text.split(TOKEN)
  return parts.map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const safeUrl = safeExternalHref(link[2])
      if (!safeUrl) return <span key={i}>{link[1]}</span>
      return (
        <a
          key={i}
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:opacity-80"
        >
          {link[1]}
        </a>
      )
    }
    const bold = part.match(/^\*\*([^*]+)\*\*$/)
    if (bold) return <strong key={i}>{bold[1]}</strong>
    return part
  })
}

export default function AnnouncementBanner({ text }: Props) {
  const [dismissed, setDismissed] = useState(true)
  const storageKey = `ann_${text.slice(0, 64)}`

  useEffect(() => {
    if (!text) return
    setDismissed(localStorage.getItem(storageKey) === '1')
  }, [storageKey, text])

  if (!text || dismissed) return null

  return (
    <div
      className="fixed top-16 left-0 right-0 z-40 flex items-center gap-3 px-4 sm:px-6 py-2.5"
      style={{ backgroundColor: '#FFCD00', color: '#121f3a' }}
    >
      <p className="text-sm font-semibold flex-1 text-center leading-snug">
        {parseInline(text)}
      </p>
      <button
        onClick={() => {
          localStorage.setItem(storageKey, '1')
          setDismissed(true)
        }}
        className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
        aria-label="Dismiss announcement"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}
