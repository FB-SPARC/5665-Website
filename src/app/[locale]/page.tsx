import { getTranslations } from 'next-intl/server'
import { createClient } from '@/lib/supabase-server'
import type { Countdown, Project, Sponsor, SiteSetting } from '@/types'
import Hero from '@/components/home/Hero'
import CountdownWidget from '@/components/home/CountdownWidget'
import StatsBar from '@/components/home/StatsBar'
import AboutTeaser from '@/components/home/AboutTeaser'
import ProjectsTeaser from '@/components/home/ProjectsTeaser'
import SponsorsMarquee from '@/components/home/SponsorsMarquee'

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'home' })
  const supabase = await createClient()

  // Fetch all data in parallel
  const [countdownRes, projectsRes, sponsorsRes, settingsRes] = await Promise.all([
    supabase.from('countdown').select('*').eq('is_active', true).single(),
    supabase
      .from('projects')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('sponsors')
      .select('*')
      .eq('is_active', true)
      .order('display_order'),
    supabase
      .from('site_settings')
      .select('key, value_en, value_tr')
      .in('key', ['hero_tagline', 'about_body']),
  ])

  const countdown = countdownRes.data as Countdown | null
  const projects = (projectsRes.data ?? []) as Project[]
  const sponsors = (sponsorsRes.data ?? []) as Sponsor[]
  const settings = (settingsRes.data ?? []) as SiteSetting[]

  function getSetting(key: string): string {
    const row = settings.find((s) => s.key === key)
    if (!row) return ''
    return (locale === 'tr' ? row.value_tr : row.value_en) ?? ''
  }

  const tagline =
    getSetting('hero_tagline') ||
    (locale === 'tr'
      ? 'Geleceğin mühendislerini yetiştiren bir robotik takımı.'
      : 'A robotics team inspiring the next generation of engineers.')

  const aboutBody =
    getSetting('about_body') ||
    (locale === 'tr'
      ? 'SPARC 5665, İstanbul merkezli bir FIRST Robotics Competition takımıdır. Teknoloji, liderlik ve iş birliğini bir araya getirerek öğrencilere dünya standartlarında deneyim sunuyoruz.'
      : 'SPARC 5665 is an Istanbul-based FIRST Robotics Competition team. We bring together technology, leadership, and collaboration to provide students with world-class experience.')

  const aboutTitle = t('about_teaser_title')
  const viewAllLabel = t('projects_view_all')

  return (
    <>
      <Hero tagline={tagline} />

      {countdown && (
        <CountdownWidget countdown={countdown} locale={locale} />
      )}

      <StatsBar />

      <AboutTeaser title={aboutTitle} body={aboutBody} />

      <ProjectsTeaser
        projects={projects}
        locale={locale}
        viewAllLabel={viewAllLabel}
      />

      <SponsorsMarquee sponsors={sponsors} />
    </>
  )
}
