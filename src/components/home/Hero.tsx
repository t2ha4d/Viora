import type { Ref } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { cn } from '@/lib/cn'
import { SPRAY } from '@/lib/motion'
import { SprayBurst } from './SprayBurst'
import { BottleImage } from './StageBottle'

interface HeroProps {
  ref?: Ref<HTMLElement>
  /** When true the bottle is drawn by the travelling layer, so the hero only leaves it room. */
  bottleTravels: boolean
  /** True on the first visit, when the text arrives with the spray. */
  intro: boolean
  spraying: boolean
  onSprayDone: () => void
}

export function Hero({ ref, bottleTravels, intro, spraying, onSprayDone }: HeroProps) {
  // With the intro, each line appears in turn; otherwise the block fades up as one.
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
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(40rem_32rem_at_50%_22%,rgb(215_184_112/0.28),transparent_70%)] lg:bg-[radial-gradient(48rem_38rem_at_26%_50%,rgb(215_184_112/0.3),transparent_70%)]"
      />
      <Container className="relative grid items-center gap-8 py-10 lg:grid-cols-2 lg:gap-0 lg:py-16">
        <div className="grid place-items-center">
          {!bottleTravels && (
            <BottleImage
              hero
              className={cn('h-[34svh] min-h-52 lg:h-[min(24.5rem,56svh)]', intro && 'spray-press')}
            />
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
            style={line(1).style}
            className={cn(
              'text-5xl leading-[1.05] text-white sm:text-6xl xl:text-7xl',
              line(1).className,
            )}
          >
            Your first choice for <span className="text-gold-500">perfumes</span>
          </h1>
          <p
            style={line(2).style}
            className={cn('mx-auto mt-6 max-w-md text-lg text-gold-100 lg:mx-0', line(2).className)}
          >
            A unique experience for every special moment. Discover iconic houses and signature
            scents, chosen with care.
          </p>
          <div
            style={line(3).style}
            className={cn(
              'mt-8 flex flex-wrap justify-center gap-3 lg:justify-start',
              line(3).className,
            )}
          >
            <ButtonLink to="/collection" size="lg">
              Discover now
            </ButtonLink>
            <ButtonLink to="/brands" size="lg" variant="outline-light">
              Shop by brand
            </ButtonLink>
          </div>
        </div>
      </Container>
      {spraying && <SprayBurst onDone={onSprayDone} />}
    </section>
  )
}
