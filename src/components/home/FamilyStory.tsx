import { ArrowRight } from 'lucide-react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Reveal } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { cn } from '@/lib/cn'
import type { Product } from '@/types'
import { familyLink, STAGES } from './featured'
import { StageScene } from './StageScene'
import { BottleImage } from './StageBottle'

const themes = [
  { section: 'bg-ivory text-night-900', muted: 'text-neutral-700', row: 'bg-gold-300/40' },
  { section: 'bg-gold-100 text-night-900', muted: 'text-neutral-700', row: 'bg-white/70' },
  { section: 'on-dark bg-night-900 text-ivory', muted: 'text-gold-300', row: 'bg-white/10' },
]

/** Position of the dot on the arc for each stage. */
const dots = [
  { cx: 6.7, cy: 25 },
  { cx: 32, cy: 6 },
  { cx: 57.3, cy: 25 },
]

const countLabel = (products: Product[], family: string) => {
  const count = products.filter((p) => p.family === family).length
  return `${count} ${count === 1 ? 'perfume' : 'perfumes'}`
}

function StagePerfume({
  products,
  slug,
  muted,
}: {
  products: Product[]
  slug: string
  muted: string
}) {
  const product = products.find((p) => p.slug === slug)
  if (!product) return null
  return (
    <p className={cn('text-sm', muted)}>
      Pictured:{' '}
      <Link to={`/product/${slug}`} className="font-semibold underline underline-offset-4">
        {product.brand.name} {product.name}
      </Link>
    </p>
  )
}

interface StoryProps {
  products: Product[]
}

/**
 * Desktop version: the stage stays pinned while scrolling moves through the families. All the
 * texts stay in the document and every family is linked from the list, so nothing depends on
 * scrolling.
 */
export function PinnedFamilyStory({
  products,
  step,
  onStepChange,
}: StoryProps & { step: number; onStepChange: (step: number) => void }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    onStepChange(Math.min(STAGES.length - 1, Math.max(0, Math.floor(progress * STAGES.length))))
  })
  const theme = themes[step]
  const current = STAGES[step]

  return (
    <section ref={ref} aria-labelledby="story-title" className="h-[300svh]">
      <div
        data-step={step}
        className={cn(
          'sticky top-0 h-svh overflow-hidden pt-(--header-h) transition-colors duration-(--motion-slow)',
          theme.section,
        )}
      >
        <Container className="grid h-full grid-cols-2">
          <div className="flex flex-col justify-center gap-5 pr-12">
            <div className="flex items-end justify-between gap-4">
              <h2 id="story-title" className="text-3xl">
                A scent family
                <br />
                for every mood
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
                  inert={i !== step}
                  className={cn(
                    'col-start-1 row-start-1 transition duration-(--motion-base)',
                    i === step ? 'opacity-100 delay-200' : 'translate-y-4 opacity-0',
                  )}
                >
                  <p className={cn('text-sm', themes[i].muted)}>{stage.mood}</p>
                  <h3 className="my-2 text-6xl xl:text-7xl">{stage.family}</h3>
                  <p className="mb-2 max-w-sm text-lg">{stage.text}</p>
                  <StagePerfume products={products} slug={stage.slug} muted={themes[i].muted} />
                </div>
              ))}
            </div>

            <ul>
              {STAGES.map((stage, i) => (
                <li key={stage.id}>
                  <Link
                    to={familyLink(stage.family)}
                    className={cn(
                      'grid grid-cols-[8rem_1fr_auto] items-center rounded-lg px-4 py-2 transition-colors duration-(--motion-base) hover:underline',
                      i === step && theme.row,
                    )}
                  >
                    <span className="font-accent">{stage.family}</span>
                    <span className={cn('text-sm', theme.muted)}>
                      {countLabel(products, stage.family)}
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>

            <ButtonLink to={familyLink(current.family)} className="self-start">
              Shop {current.family.toLowerCase()} scents
            </ButtonLink>
          </div>

          <div className="relative my-auto h-[92%] overflow-hidden rounded-3xl">
            {STAGES.map((stage, i) => (
              <StageScene
                key={stage.id}
                stage={stage.id}
                className={cn(
                  'absolute inset-0 transition-[clip-path] duration-(--motion-slow)',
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
export function StackedFamilyStory({ products }: StoryProps) {
  return (
    <section aria-labelledby="story-title" className="py-16">
      <Container>
        <Reveal className="mx-auto mb-8 max-w-xl text-center">
          <h2 id="story-title" className="text-4xl">
            A scent family for every mood
          </h2>
        </Reveal>
        <ul className="mx-auto grid max-w-xl gap-4">
          {STAGES.map((stage, i) => (
            <li key={stage.id}>
              <Reveal
                className={cn('rounded-3xl border border-gold-500/40 p-6', themes[i].section)}
              >
                <div className="flex items-center gap-5">
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-sm', themes[i].muted)}>{stage.mood}</p>
                    <h3 className="my-1 text-4xl">{stage.family}</h3>
                  </div>
                  {/* The first bottle is already the hero image. */}
                  {i > 0 && <BottleImage stage={i} className="h-32 shrink-0" />}
                </div>
                <p className="mt-2">{stage.text}</p>
                <div className="mt-3">
                  <StagePerfume products={products} slug={stage.slug} muted={themes[i].muted} />
                </div>
                <Link
                  to={familyLink(stage.family)}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
                >
                  Shop {stage.family.toLowerCase()} scents ({countLabel(products, stage.family)})
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
