import { lazy, Suspense, useState, type Ref } from 'react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { GoldBackdrop } from '@/components/ui/GoldBackdrop'
import { cn } from '@/lib/cn'
import { SPRAY } from '@/lib/motion'
import { SprayBurst } from './SprayBurst'
import { BottleImage, BottleShadow } from './StageBottle'

// Downloaded only when someone asks for it.
const ScentQuiz = lazy(() =>
  import('@/components/quiz/ScentQuiz').then((module) => ({ default: module.ScentQuiz })),
)

interface HeroProps {
  ref?: Ref<HTMLElement>
  /** When true the bottle is drawn by the travelling layer, so the hero only leaves it room. */
  bottleTravels: boolean
  /** True on the first visit, when the supporting text arrives with the spray. */
  intro: boolean
  spraying: boolean
  onSprayDone: () => void
}

export function Hero({ ref, bottleTravels, intro, spraying, onSprayDone }: HeroProps) {
  const [quiz, setQuiz] = useState<'unused' | 'open' | 'closed'>('unused')

  // With the intro, the title is there at once and the mist passes over it, while the other
  // lines appear in turn. Otherwise the block fades up as one.
  const line = (index: number) =>
    intro
      ? {
          className: 'spray-in',
          style: { animationDelay: `${SPRAY.textStart + index * SPRAY.textStep}s` },
        }
      : { className: '', style: undefined }

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="on-dark relative -mt-(--header-h) flex min-h-svh items-center overflow-hidden bg-night-900 pt-(--header-h)"
    >
      <GoldBackdrop />
      <Container className="relative grid items-center gap-8 py-10 lg:grid-cols-2 lg:gap-0 lg:py-16">
        <div className="grid place-items-center">
          {!bottleTravels && (
            <div className="relative">
              <div className="float-bottle">
                <BottleImage
                  hero
                  className={cn(
                    'h-[34svh] min-h-52 lg:h-[min(24.5rem,56svh)]',
                    intro && 'spray-press',
                  )}
                />
              </div>
              <BottleShadow className="absolute inset-x-[8%] -bottom-4" />
            </div>
          )}
        </div>

        <div className={cn('text-center lg:pl-6 lg:text-left', !intro && 'animate-fade-up')}>
          <p
            style={line(0).style}
            className={cn(
              'mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-gold-500',
              line(0).className,
            )}
          >
            Luxury perfumes
          </p>
          <h1
            id="hero-title"
            className="text-5xl leading-[1.05] text-white sm:text-6xl xl:text-7xl"
          >
            Your first choice for <span className="text-gold-500">perfumes</span>
          </h1>
          <p
            style={line(1).style}
            className={cn('mx-auto mt-6 max-w-md text-lg text-gold-100 lg:mx-0', line(1).className)}
          >
            A unique experience for every special moment. Discover iconic houses and signature
            scents, chosen with care.
          </p>
          <div
            style={line(2).style}
            className={cn(
              'mt-8 flex flex-wrap justify-center gap-3 lg:justify-start',
              line(2).className,
            )}
          >
            <ButtonLink to="/collection" size="lg">
              Discover now
            </ButtonLink>
            <Button
              size="lg"
              variant="outline-light"
              aria-haspopup="dialog"
              onClick={() => setQuiz('open')}
            >
              Find my scent
            </Button>
          </div>
        </div>
      </Container>
      {spraying && <SprayBurst onDone={onSprayDone} />}
      {quiz !== 'unused' && (
        <Suspense fallback={null}>
          <ScentQuiz open={quiz === 'open'} onClose={() => setQuiz('closed')} />
        </Suspense>
      )}
    </section>
  )
}
