import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import AnimateOnScroll from '@/components/ui/AnimateOnScroll'
import type { Project } from '@/types'

interface Props {
  projects: Project[]
  locale: string
  viewAllLabel: string
}

export default function ProjectsTeaser({ projects, locale, viewAllLabel }: Props) {
  return (
    <section
      className="w-full py-20 px-4"
      style={{ backgroundColor: '#0A0F1E' }}
    >
      <div className="max-w-6xl mx-auto">
        <AnimateOnScroll>
          <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
            <div>
              <p
                className="text-sm font-semibold tracking-[0.25em] uppercase mb-2"
                style={{ color: '#FFCD00' }}
              >
                What We Build
              </p>
              <h2 className="text-3xl md:text-5xl font-black text-white">
                {locale === 'tr' ? 'Projelerimiz' : 'Our Projects'}
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-semibold transition-all duration-200 hover:scale-105"
              style={{
                borderColor: '#FFCD00',
                color: '#FFCD00',
              }}
            >
              {viewAllLabel}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </Link>
          </div>
        </AnimateOnScroll>

        {projects.length === 0 ? (
          <AnimateOnScroll>
            <p className="text-center py-12" style={{ color: '#9CA3AF' }}>
              No projects to display yet.
            </p>
          </AnimateOnScroll>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, i) => {
              const title = locale === 'tr' ? project.title_tr : project.title_en
              const description =
                locale === 'tr' ? project.description_tr : project.description_en

              return (
                <AnimateOnScroll
                  key={project.id}
                  delay={Math.min(i * 0.08, 0.4)}
                  direction="up"
                >
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group flex flex-col rounded-2xl overflow-hidden transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl"
                    style={{ backgroundColor: '#111827' }}
                  >
                    {/* Cover image */}
                    <div className="relative h-52 w-full overflow-hidden flex-shrink-0">
                      {project.cover_image_url ? (
                        <Image
                          src={project.cover_image_url}
                          alt={title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div
                          className="absolute inset-0 flex items-center justify-center"
                          style={{
                            background:
                              'linear-gradient(135deg, #003399 0%, #FFCD00 100%)',
                          }}
                        >
                          <span className="text-4xl font-black text-white opacity-30 select-none">
                            SPARC
                          </span>
                        </div>
                      )}
                      {/* Yellow bar overlay on hover */}
                      <div
                        className="absolute bottom-0 left-0 right-0 h-1 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                        style={{ backgroundColor: '#FFCD00' }}
                      />
                    </div>

                    {/* Card body */}
                    <div className="flex flex-col flex-1 p-5">
                      <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-[#FFCD00] transition-colors duration-200">
                        {title}
                      </h3>
                      {description && (
                        <p
                          className="text-sm leading-relaxed line-clamp-3 flex-1"
                          style={{ color: '#9CA3AF' }}
                        >
                          {description}
                        </p>
                      )}
                      <span
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors duration-200 group-hover:text-[#FFCD00]"
                        style={{ color: '#9CA3AF' }}
                      >
                        {locale === 'tr' ? 'Devamını Oku' : 'Read More'}
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </span>
                    </div>
                  </Link>
                </AnimateOnScroll>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
