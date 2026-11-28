import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { Empty, Markdown, Poster, ProjectCard, SectionHead } from "@/components/actfirst/ui";
import { AF_BASE, getActFirstProjects, getActFirstText, tr } from "@/lib/actfirst";
import { safeExternalHref } from "@/lib/safe-href";

export default async function ActFirstHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [text, projects] = await Promise.all([getActFirstText(locale), getActFirstProjects()]);
  const booklet = safeExternalHref(text.booklet_url);
  const [lead, ...rest] = text.tagline.split(/,\s*/);

  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 pb-20 grid gap-10 md:grid-cols-[1fr_auto] items-center">
        <AnimateOnScroll>
          <h1 className="af-display text-[clamp(4.5rem,13vw,10rem)] text-[var(--af-forest)]">
            {lead}
            {rest.length > 0 && <span className="block af-hash">{rest.join(", ")}</span>}
          </h1>
          <p className="mt-6 max-w-xl text-lg font-medium">{text.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {text.join_url && (
              <a href={text.join_url} target="_blank" rel="noopener noreferrer" className="af-btn">
                {tr(locale, "Become an Ambassador", "Elçi Ol")}
              </a>
            )}
            <a href={text.instagram_url} target="_blank" rel="noopener noreferrer" className="af-btn af-btn-ghost">
              Instagram
            </a>
          </div>
        </AnimateOnScroll>
        <AnimateOnScroll delay={0.1}>
          <div className="relative mx-auto w-56 sm:w-72">
            <div className="absolute -inset-3 rounded-full border-[1.5px] border-dashed border-[var(--af-forest)]" />
            <div className="relative grid aspect-square place-items-center rounded-full bg-white shadow-xl">
              <Image src="/actfirst/logo-wide.png" alt="ActFIRST" width={402} height={123} priority className="w-[78%] h-auto" />
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* Colour strip from the post grid */}
      <div className="grid grid-cols-4 h-3" aria-hidden>
        {["--af-orange", "--af-navy", "--af-green", "--af-blue"].map((v) => (
          <span key={v} style={{ background: `var(${v})` }} />
        ))}
      </div>

      {/* About */}
      <section id="about" className="mx-auto max-w-6xl px-4 sm:px-6 pt-20 scroll-mt-20">
        <SectionHead title={tr(locale, "What is ActFIRST?", "ActFIRST Nedir?")} />
        <div className="grid gap-6 lg:grid-cols-3">
          {[
            [tr(locale, "Explanation", "Açıklama"), text.explanation],
            [tr(locale, "Our Vision", "Vizyonumuz"), text.vision],
            [tr(locale, "Mission & Values", "Misyon & Değerler"), text.mission],
          ].map(([title, body], i) => (
            <AnimateOnScroll key={title} delay={i * 0.08}>
              <Poster title={title}>
                <Markdown>{body}</Markdown>
              </Poster>
            </AnimateOnScroll>
          ))}
        </div>
      </section>

      {/* Ambassador 101 */}
      <section id="ambassador" className="mt-24 scroll-mt-16 bg-[var(--af-forest)] text-[var(--af-paper)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20 grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <AnimateOnScroll>
            <h2 className="af-display text-[clamp(4rem,9vw,7rem)]">
              {tr(locale, "How to be an Ambassador", "Nasıl Elçi Olunur")}
              <span className="block text-[var(--af-green)]">101</span>
            </h2>
            {text.join_url && (
              <a href={text.join_url} target="_blank" rel="noopener noreferrer" className="af-btn mt-8 !bg-[var(--af-paper)] !text-[var(--af-forest)]">
                {tr(locale, "Become an Ambassador →", "Elçi Ol →")}
              </a>
            )}
            {booklet && (
              <a href={booklet} target="_blank" rel="noopener noreferrer" className="af-booklet group mt-10">
                <span className="af-booklet-cover" aria-hidden>
                  <span className="af-display">#ACT<br />FIRST</span>
                  <span className="af-display text-[var(--af-green)]">101</span>
                </span>
                <span>
                  <span className="af-display block text-4xl">
                    {tr(locale, "The Ambassador 101 Booklet", "Elçilik 101 Kitapçığı")}
                  </span>
                  <span className="mt-2 inline-block text-sm font-bold underline underline-offset-4 decoration-[var(--af-green)] group-hover:text-white">
                    {tr(locale, "Read the booklet ↗", "Kitapçığı oku ↗")}
                  </span>
                </span>
              </a>
            )}
          </AnimateOnScroll>
          <AnimateOnScroll delay={0.1}>
            <div className="af-steps">
              <Markdown>{text.ambassador}</Markdown>
            </div>
          </AnimateOnScroll>
        </div>
      </section>

      {/* Projects */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-24">
        <SectionHead
          title={tr(locale, "Projects & More", "Projeler ve Fazlası")}
          href={`${AF_BASE}/projects`}
          more={projects.length > 3 ? tr(locale, "See all", "Tümünü gör") : undefined}
        />
        {projects.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((p, i) => (
              <AnimateOnScroll key={p.id} delay={i * 0.06}>
                <ProjectCard p={p} locale={locale} i={i} />
              </AnimateOnScroll>
            ))}
          </div>
        ) : (
          <Empty>{tr(locale, "Projects coming soon.", "Projeler yakında.")}</Empty>
        )}
      </section>

      {/* Join */}
      {text.join_url && (
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-24">
          <div className="bg-[var(--af-forest)] px-6 py-12 sm:px-12 text-[var(--af-paper)] grid gap-6 md:grid-cols-[1fr_auto] items-center">
            <h2 className="af-display text-6xl sm:text-7xl">
              {tr(locale, "Every action counts", "Her adım önemlidir")}
              <span className="block text-[var(--af-green)]">#ACTFIRST</span>
            </h2>
            <a href={text.join_url} target="_blank" rel="noopener noreferrer" className="af-btn !bg-[var(--af-paper)] !text-[var(--af-forest)]">
              {tr(locale, "Join the ambassadors →", "Elçilere katıl →")}
            </a>
          </div>
        </section>
      )}
    </>
  );
}
