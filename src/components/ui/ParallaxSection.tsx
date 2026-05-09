'use client'
import { useRef } from 'react'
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
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', `${speed * 100}%`])

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="absolute inset-0 scale-110">
        <Image src={imageSrc} alt={imageAlt} fill className="object-cover" priority />
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(10,15,30,0.70)' }} />
      </motion.div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}
