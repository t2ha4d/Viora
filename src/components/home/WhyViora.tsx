import { Gem, Hourglass, Sparkles, type LucideIcon } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import floral from '@/assets/home/floral-gold.webp'
import { staggerDelay } from '@/lib/motion'

const reasons: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Gem,
    title: 'Quality',
    text: 'Only fragrances that meet the highest standards, with luxurious formulas made to last.',
  },
  {
    icon: Hourglass,
    title: 'Longevity',
    text: 'Scents designed to stay with you all day, leaving you confident and refreshed at every moment.',
  },
  {
    icon: Sparkles,
    title: 'Perfection',
    text: 'Close attention to every detail, from the choice of ingredients to the design of the bottle.',
  },
]

export function WhyViora() {
  return (
    <section aria-labelledby="why-title" className="relative overflow-hidden py-20 sm:py-28">
      <img
        src={floral}
        alt=""
        aria-hidden="true"
        loading="lazy"
        width={473}
        height={280}
        className="pointer-events-none absolute -right-10 top-0 w-72 opacity-60 sm:w-96"
      />
      <Container className="relative">
        <SectionHeading
          id="why-title"
          title="Why Viora?"
          subtitle="We curate perfumes that reflect luxury and authenticity in every detail."
        />
        <ul className="grid gap-6 md:grid-cols-3">
          {reasons.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal
                delay={staggerDelay(i * 2)}
                className="h-full rounded-2xl border border-gold-300/70 bg-white/80 p-8 text-center backdrop-blur-sm transition-shadow hover:shadow-xl hover:shadow-gold-500/20"
              >
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-night-900 text-gold-500">
                  <Icon size={26} aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-sans text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-neutral-700">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
