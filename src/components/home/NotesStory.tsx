import { useMotionValueEvent, useScroll } from 'motion/react'
import { useRef, useState } from 'react'
import { Reveal } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { cn } from '@/lib/cn'
import type { Product } from '@/types'
import { STAGES } from './featured'
import { StageScene } from './StageScene'

const themes = [
  { section: 'bg-ivory text-night-900', muted: 'text-neutral-700', row: 'bg-gold-300/40' },
  { section: 'bg-gold-100 text-night-900', muted: 'text-neutral-700', row: 'bg-white/70' },
  { section: 'on-dark bg-night-900 text-ivory', muted: 'text-gold-300', row: 'bg-white/10' },
]

/** Position of the dot on the arc for each stage: morning, noon, night. */
const dots = [
  { cx: 6.7, cy: 25 },
  { cx: 32, cy: 6 },
  { cx: 57.3, cy: 25 },
]

/**
 * Desktop version: the stage stays pinned while scrolling moves through the three moments.
 * All three texts stay in the document, so screen readers get them without scrolling.
 */
export function PinnedNotesStory({ product }: { product: Product }) {
  const ref = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80px', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    setStep(Math.min(STAGES.length - 1, Math.max(0, Math.floor(progress * STAGES.length))))
  })
  const theme = themes[step]

  return (
    <section ref={ref} aria-labelledby="story-title" className="h-[calc(300svh-15rem)]">
      <div
        data-step={step}
        className={cn(
          'sticky top-20 h-[calc(100svh-5rem)] overflow-hidden transition-colors duration-(--motion-slow)',
          theme.section,
        )}
      >
        <Container className="grid h-full grid-cols-2">
          <div className="flex flex-col justify-center gap-6 pr-12">
            <div className="flex items-end justify-between gap-4">
              <h2 id="story-title" className="text-3xl">
                {product.brand.name} {product.name},
                <br />
                in three moments
              </h2>
              <svg
                aria-hidden="true"
                viewBox="0 0 64 36"
                className="w-20 shrink-0 overflow-visible"
              >
                <path d="M3 34a29 29 0 0 1 58 0" fill="none" stroke="currentColor" opacity="0.3" />
                <circle
                  r="3.5"
                  className="fill-gold-700 transition-all duration-(--motion-slow)"
                  style={{ cx: dots[step].cx, cy: dots[step].cy }}
                />
              </svg>
            </div>

            <div className="grid">
              {STAGES.map((stage, i) => (
                <div
                  key={stage.id}
                  className={cn(
                    'col-start-1 row-start-1 transition duration-(--motion-base)',
                    i === step ? 'opacity-100 delay-200' : 'translate-y-4 opacity-0',
                  )}
                >
                  <p className={cn('text-sm', theme.muted)}>{stage.when}</p>
                  <h3 className="my-2 text-6xl xl:text-7xl">{stage.title}</h3>
                  <p className="max-w-sm text-lg">{stage.text}</p>
                </div>
              ))}
            </div>

            <dl>
              {STAGES.map((stage, i) => (
                <div
                  key={stage.id}
                  className={cn(
                    'grid grid-cols-[7rem_1fr] items-baseline rounded-lg px-4 py-2 transition-colors duration-(--motion-base)',
                    i === step && theme.row,
                  )}
                >
                  <dt className={cn('text-sm capitalize', theme.muted)}>{stage.notes} notes</dt>
                  <dd className="font-accent">{product.notes[stage.notes].join(', ')}</dd>
                </div>
              ))}
            </dl>

            <ButtonLink to={`/product/${product.slug}`} className="self-start">
              Discover {product.name}
            </ButtonLink>
          </div>

          <div className="relative my-auto h-[88%] overflow-hidden rounded-3xl">
            {STAGES.map((stage, i) => (
              <StageScene
                key={stage.id}
                stage={stage.id}
                className={cn(
                  'absolute inset-0 transition-[clip-path] duration-(--motion-slow) ease-out',
                  i <= step ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(100%_0_0_0)]',
                )}
              />
            ))}
            {/* Soft plinth under the bottle, which rests in the centre of this panel. */}
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-[calc(50%+min(24.5rem,56svh)*0.39)] h-10 w-64 -translate-x-1/2 rounded-[50%] bg-night-900/35 blur-xl"
            />
          </div>
        </Container>
      </div>
    </section>
  )
}

/** Phones, short screens and reduced motion: the same content, stacked. */
export function StackedNotesStory({ product }: { product: Product }) {
  return (
    <section aria-labelledby="story-title" className="py-16">
      <Container>
        <Reveal className="mx-auto mb-8 max-w-xl text-center">
          <h2 id="story-title" className="text-4xl">
            {product.brand.name} {product.name}, in three moments
          </h2>
        </Reveal>
        <ol className="mx-auto grid max-w-xl gap-4">
          {STAGES.map((stage, i) => (
            <li key={stage.id}>
              <Reveal
                className={cn('rounded-3xl border border-gold-500/40 p-6', themes[i].section)}
              >
                <p className={cn('text-sm', themes[i].muted)}>{stage.when}</p>
                <h3 className="my-1 text-4xl">{stage.title}</h3>
                <p>{stage.text}</p>
                <p className="mt-4 font-accent">
                  <span className={cn('mr-2 font-sans text-sm capitalize', themes[i].muted)}>
                    {stage.notes} notes
                  </span>
                  {product.notes[stage.notes].join(', ')}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="mt-8 text-center">
          <ButtonLink to={`/product/${product.slug}`}>Discover {product.name}</ButtonLink>
        </div>
      </Container>
    </section>
  )
}
