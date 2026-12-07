import { useScroll, useTransform, type MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import { CurvedEdge } from '@/components/motion/CurvedEdge'
import { Reveal } from '@/components/motion/Reveal'
import { Container } from '@/components/ui/Container'
import { Rating } from '@/components/ui/Rating'
import { testimonials, type Testimonial } from '@/data/testimonials'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { staggerDelay } from '@/lib/motion'

const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('')

/** Start and end offset of each card in pixels: different speeds give the sense of depth. */
const drift: [number, number][] = [
  [130, -30],
  [250, 10],
  [180, -60],
]

const PARALLAX_QUERY = '(min-width: 768px) and (prefers-reduced-motion: no-preference)'

function Card({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-gold-500/30 bg-night-800 p-8 shadow-2xl shadow-black/30">
      <Rating value={5} showValue={false} />
      <blockquote className="mt-4 flex-1 text-gold-100">
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-full bg-gold-500 text-sm font-bold text-night-900"
        >
          {initials(testimonial.name)}
        </span>
        <span className="font-semibold text-white">{testimonial.name}</span>
      </figcaption>
    </figure>
  )
}

function DriftingCard({
  testimonial,
  progress,
  range,
}: {
  testimonial: Testimonial
  progress: MotionValue<number>
  range: [number, number]
}) {
  const y = useTransform(progress, [0, 1], range)
  return (
    <m.li style={{ y }}>
      <Card testimonial={testimonial} />
    </m.li>
  )
}

export function Testimonials() {
  const ref = useRef<HTMLElement>(null)
  const parallax = useMediaQuery(PARALLAX_QUERY)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })

  return (
    <section
      ref={ref}
      aria-labelledby="testimonials-title"
      className="on-dark relative z-20 bg-night-900 py-20 sm:py-28"
    >
      <CurvedEdge className="fill-night-900" />
      <Container>
        <div className="text-center">
          <p className="text-gold-100">What makes our perfumes unforgettable.</p>
          <h2
            id="testimonials-title"
            className="mt-4 text-[clamp(3.5rem,13vw,11rem)] leading-none text-gold-500"
          >
            Kind words
          </h2>
        </div>
        {/* The cards ride up over the lower part of the giant title. */}
        <ul className="relative mt-8 grid gap-6 md:-mt-10 md:grid-cols-3">
          {testimonials.map((t, i) =>
            parallax ? (
              <DriftingCard
                key={t.id}
                testimonial={t}
                progress={scrollYProgress}
                range={drift[i % drift.length]}
              />
            ) : (
              <li key={t.id}>
                <Reveal className="h-full" delay={staggerDelay(i)}>
                  <Card testimonial={t} />
                </Reveal>
              </li>
            ),
          )}
        </ul>
      </Container>
    </section>
  )
}
