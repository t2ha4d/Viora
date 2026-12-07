import type { Ref } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { BottleImage } from './BottleImage'

interface HeroProps {
  ref?: Ref<HTMLElement>
  /** When true the bottle is drawn by the travelling layer, so the hero only leaves it room. */
  bottleTravels: boolean
}

export function Hero({ ref, bottleTravels }: HeroProps) {
  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="on-dark relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-night-900 sm:min-h-[calc(100svh-5rem)]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(40rem_32rem_at_50%_22%,rgb(215_184_112/0.28),transparent_70%)] lg:bg-[radial-gradient(48rem_38rem_at_26%_50%,rgb(215_184_112/0.3),transparent_70%)]"
      />
      <Container className="relative grid items-center gap-8 py-10 lg:grid-cols-2 lg:gap-0 lg:py-16">
        <div className="grid place-items-center">
          {!bottleTravels && (
            <BottleImage className="h-[34svh] min-h-52 lg:h-[min(24.5rem,56svh)]" />
          )}
        </div>

        <div className="animate-fade-up text-center lg:pl-6 lg:text-left">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-gold-500">
            Luxury perfumes
          </p>
          <h1
            id="hero-title"
            className="text-5xl leading-[1.05] text-white sm:text-6xl xl:text-7xl"
          >
            Your first choice for <span className="text-gold-500">perfumes</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-lg text-gold-100 lg:mx-0">
            A unique experience for every special moment. Discover iconic houses and signature
            scents, chosen with care.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <ButtonLink to="/collection" size="lg">
              Discover now
            </ButtonLink>
            <ButtonLink to="/brands" size="lg" variant="outline-light">
              Shop by brand
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  )
}
