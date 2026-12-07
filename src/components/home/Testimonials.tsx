import { CurvedEdge } from '@/components/motion/CurvedEdge'
import { Container } from '@/components/ui/Container'
import { Rating } from '@/components/ui/Rating'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { testimonials } from '@/data/testimonials'

const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('')

export function Testimonials() {
  return (
    <section
      aria-labelledby="testimonials-title"
      className="on-dark relative z-20 bg-night-900 py-20 sm:py-28"
    >
      <CurvedEdge className="fill-night-900" />
      <Container>
        <div className="[&_h2]:text-gold-500 [&_p]:text-gold-100">
          <SectionHeading
            id="testimonials-title"
            title="What our clients say"
            subtitle="What makes our perfumes unforgettable."
          />
        </div>
        <ul className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.id}>
              <figure className="flex h-full flex-col rounded-2xl border border-gold-500/30 bg-night-800 p-8">
                <Rating value={5} showValue={false} />
                <blockquote className="mt-4 flex-1 text-gold-100">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-10 place-items-center rounded-full bg-gold-500 text-sm font-bold text-night-900"
                  >
                    {initials(t.name)}
                  </span>
                  <span className="font-semibold text-white">{t.name}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
