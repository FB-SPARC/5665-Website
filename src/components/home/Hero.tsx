'use client'
import { motion } from 'framer-motion'
import ParallaxSection from '@/components/ui/ParallaxSection'

interface Props {
  tagline: string
}

export default function Hero({ tagline }: Props) {
  return (
    <ParallaxSection
      imageSrc="https://sparc5665.com/images/team.jpg"
      imageAlt="SPARC Team"
      className="min-h-screen flex items-center justify-center"
    >
      <div className="text-center px-4 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <motion.p
            className="text-sm md:text-base font-semibold tracking-[0.3em] uppercase mb-4"
            style={{ color: '#FFCD00' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            FRC Team
          </motion.p>

          <h1 className="text-5xl md:text-8xl font-black text-white uppercase leading-none tracking-tight mb-2">
            FENERBAHÇE DOĞUŞ
            <br />
            <span style={{ color: '#FFCD00' }}>SPARC</span>
            <span className="text-white"> 5665</span>
          </h1>

          <motion.p
            className="mt-6 text-lg md:text-2xl font-light max-w-2xl mx-auto"
            style={{ color: '#9CA3AF' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            {tagline}
          </motion.p>
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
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
      </motion.div>
    </ParallaxSection>
  )
}
