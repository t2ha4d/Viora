import { lazy, Suspense, useState, type Ref } from 'react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { GoldBackdrop } from '@/components/ui/GoldBackdrop'
import { cn } from '@/lib/cn'
import { HeroText } from './HeroText'
import { SprayBurst } from './SprayBurst'
import { BottleShadow } from './StageBottle'
import { VioraBottle } from './VioraBottle'

// Downloaded only when someone asks for it.
const ScentQuiz = lazy(() =>
  import('@/components/quiz/ScentQuiz').then((module) => ({ default: module.ScentQuiz })),
)

interface HeroProps {
  ref?: Ref<HTMLElement>
  /** When true the bottle is drawn by the travelling layer, so the hero only leaves it room. */
  bottleTravels: boolean
  /** True on the first visit, when the text types itself in as the spray plays. */
  intro: boolean
  spraying: boolean
  onSprayDone: () => void
}

export function Hero({ ref, bottleTravels, intro, spraying, onSprayDone }: HeroProps) {
  const [quiz, setQuiz] = useState<'unused' | 'open' | 'closed'>('unused')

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
                <VioraBottle
                  className={cn(
                    'h-[36svh] min-h-56 lg:h-[min(27rem,60svh)]',
                    intro && 'spray-press',
                  )}
                />
              </div>
              <BottleShadow className="absolute inset-x-[8%] -bottom-4" />
            </div>
          )}
        </div>

        <div className={cn('text-center lg:pl-6 lg:text-left', !intro && 'animate-fade-up')}>
          <HeroText typing={intro} />
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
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
