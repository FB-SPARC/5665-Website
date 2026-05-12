'use client'
import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import Image from 'next/image'

interface Props {
  imageSrc: string
  imageAlt: string
  children: React.ReactNode
  className?: string
  speed?: number
}

export default function ParallaxSection({
  imageSrc,
  imageAlt,
  children,
  className = '',
  speed = 0.3,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [imgError, setImgError] = useState(false)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', `${speed * 100}%`])

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="absolute inset-0 scale-110">
        {imgError ? (
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(255,205,0,0.12) 0%, transparent 70%), #121f3a',
            }}
          />
        ) : (
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            className="object-cover"
            priority
            onError={() => setImgError(true)}
          />
        )}
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(18,31,58,0.80)' }} />
      </motion.div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}
