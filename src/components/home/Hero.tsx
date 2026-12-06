import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import hero800 from '@/assets/home/hero-800.webp'
import hero1600 from '@/assets/home/hero-1600.webp'

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="on-dark relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-night-900 sm:min-h-[min(46rem,calc(100svh-5rem))] sm:items-center"
    >
      <img
        src={hero1600}
        srcSet={`${hero800} 800w, ${hero1600} 1600w`}
        sizes="(min-width: 1024px) 70vw, 100vw"
        alt="An amber perfume bottle resting on gilded wood against dark silk"
        width={1600}
        height={865}
        fetchPriority="high"
        className="absolute inset-x-0 top-0 -z-20 h-[62%] w-full object-cover object-[50%_30%] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-full lg:w-[72%] lg:object-center lg:[mask-image:linear-gradient(to_right,transparent,black_40%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-night-900 from-45% via-night-900/60 via-65% to-transparent lg:bg-linear-to-r lg:from-night-900 lg:via-night-900/40 lg:to-transparent"
      />

      <Container className="pb-12 pt-[48svh] sm:py-24 lg:pt-24">
        <div className="max-w-xl animate-fade-up">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-gold-500">
            Luxury perfumes
          </p>
          <h1
            id="hero-title"
            className="text-5xl leading-[1.05] text-white sm:text-6xl lg:text-7xl"
          >
            Your first choice for <span className="text-gold-500">perfumes</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-gold-100">
            A unique experience for every special moment. Discover iconic houses and signature
            scents, chosen with care.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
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
