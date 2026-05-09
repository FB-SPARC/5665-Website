'use client'
import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import LocaleSwitcher from './LocaleSwitcher'

const NAV_LINKS = [
  { key: 'home', href: '/' },
  { key: 'about', href: '/about' },
  { key: 'team', href: '/team' },
  { key: 'projects', href: '/projects' },
  { key: 'robots', href: '/robots' },
  { key: 'sponsors', href: '/sponsors' },
  { key: 'contact', href: '/contact' },
] as const

export default function Navbar() {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close drawer on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  function isActive(href: string) {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        backgroundColor: scrolled
          ? 'rgba(10,15,30,0.92)'
          : 'rgba(10,15,30,0.75)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
      }}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="flex-shrink-0 text-xl font-extrabold tracking-tight select-none"
            style={{ color: '#FFCD00' }}
          >
            SPARC{' '}
            <span className="text-white font-semibold">5665</span>
          </Link>

          {/* Desktop nav links — centered */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ key, href }) => {
              const active = isActive(href)
              return (
                <Link
                  key={key}
                  href={href}
                  className="relative px-3 py-2 text-sm font-medium transition-colors duration-200 rounded-md group"
                  style={{ color: active ? '#FFCD00' : '#9CA3AF' }}
                >
                  <span className="group-hover:text-white transition-colors duration-200">
                    {t(key)}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                      style={{ backgroundColor: '#FFCD00' }}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              )
            })}
          </div>

          {/* Desktop right side */}
          <div className="hidden md:flex items-center gap-4">
            <LocaleSwitcher />
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="md:hidden flex flex-col justify-center items-center w-10 h-10 gap-1.5 rounded-md focus:outline-none"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <motion.span
              animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.2 }}
              className="block w-6 h-0.5 rounded-full"
              style={{ backgroundColor: '#FFCD00' }}
            />
            <motion.span
              animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.15 }}
              className="block w-6 h-0.5 rounded-full"
              style={{ backgroundColor: '#FFCD00' }}
            />
            <motion.span
              animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.2 }}
              className="block w-6 h-0.5 rounded-full"
              style={{ backgroundColor: '#FFCD00' }}
            />
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden"
            style={{ backgroundColor: 'rgba(10,15,30,0.97)' }}
          >
            <div className="px-4 pb-4 pt-2 flex flex-col gap-1">
              {NAV_LINKS.map(({ key, href }) => {
                const active = isActive(href)
                return (
                  <Link
                    key={key}
                    href={href}
                    className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors duration-200"
                    style={{
                      color: active ? '#FFCD00' : '#9CA3AF',
                      backgroundColor: active ? 'rgba(255,205,0,0.08)' : 'transparent',
                    }}
                  >
                    {active && (
                      <span
                        className="w-1 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: '#FFCD00' }}
                      />
                    )}
                    {t(key)}
                  </Link>
                )
              })}
              <div className="mt-2 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <LocaleSwitcher />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
