import AnimateOnScroll from '@/components/ui/AnimateOnScroll'

interface Props {
  title: string
  body: string
}

export default function AboutTeaser({ title, body }: Props) {
  return (
    <section
      className="w-full py-20 px-4"
      style={{ backgroundColor: '#111827' }}
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12 md:gap-16">
        {/* Text — left */}
        <div className="flex-1 min-w-0">
          <AnimateOnScroll direction="left">
            <p
              className="text-sm font-semibold tracking-[0.25em] uppercase mb-3"
              style={{ color: '#FFCD00' }}
            >
              About Us
            </p>
            <h2 className="text-3xl md:text-5xl font-black text-white leading-tight mb-6">
              {title}
            </h2>
            <p
              className="text-base md:text-lg leading-relaxed"
              style={{ color: '#9CA3AF' }}
            >
              {body}
            </p>
          </AnimateOnScroll>
        </div>

        {/* Decorative element — right */}
        <AnimateOnScroll direction="right" delay={0.15} className="flex-shrink-0 hidden md:flex">
          <div className="relative w-48 h-48">
            {/* Outer ring */}
            <div
              className="absolute inset-0 rounded-full border-4 opacity-20"
              style={{ borderColor: '#FFCD00' }}
            />
            {/* Middle ring */}
            <div
              className="absolute inset-6 rounded-full border-2 opacity-40"
              style={{ borderColor: '#FFCD00' }}
            />
            {/* Center */}
            <div
              className="absolute inset-12 rounded-full flex items-center justify-center"
              style={{ backgroundColor: '#FFCD00' }}
            >
              <span className="text-xs font-black text-black tracking-wider">5665</span>
            </div>
            {/* Accent dot */}
            <div
              className="absolute top-2 right-2 w-4 h-4 rounded-full"
              style={{ backgroundColor: '#003399' }}
            />
            <div
              className="absolute bottom-2 left-2 w-3 h-3 rounded-full"
              style={{ backgroundColor: '#FFCD00', opacity: 0.6 }}
            />
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  )
}
