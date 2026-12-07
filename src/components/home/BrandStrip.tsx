import { Link } from 'react-router-dom'
import { Reveal } from '@/components/motion/Reveal'
import { Container } from '@/components/ui/Container'
import { useBrands } from '@/hooks/useCatalog'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { getBrandLogo } from '@/lib/brandLogo'
import { cn } from '@/lib/cn'
import { STAGGER } from '@/lib/motion'
import { CINEMATIC_QUERY } from './featured'

// Heights chosen so the logos look equally weighted; their shapes differ a lot.
const heights: Record<string, string> = {
  dior: 'h-6',
  chanel: 'h-5',
  givenchy: 'h-3.5',
  'hugo-boss': 'h-4',
  burberry: 'h-3.5',
  gucci: 'h-4.5',
  'jean-paul-gaultier': 'h-10',
}

export function BrandStrip() {
  const { data: brands = [] } = useBrands()
  // The pinned scent families end on navy; the stacked version above is ivory.
  const afterNavy = useMediaQuery(CINEMATIC_QUERY)

  return (
    <section aria-label="Featured brands" className="relative z-20 bg-night-900">
      {!afterNavy && (
        <div aria-hidden="true" className="h-32 bg-linear-to-b from-ivory to-night-900" />
      )}
      <div className="on-dark relative">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(45%_50%_at_50%_50%,rgb(215_184_112/0.16),transparent_100%)]"
        />
        <Container className="relative">
          <ul className="mx-auto grid max-w-4xl grid-cols-2 justify-items-center gap-x-4 gap-y-4 py-10 sm:grid-cols-4">
            {brands.map((brand, i) => {
              const logo = getBrandLogo(brand.id)
              return (
                <li key={brand.id}>
                  <Reveal delay={i * STAGGER}>
                    <Link
                      to={`/collection?brand=${brand.id}`}
                      className="group grid min-h-12 min-w-12 place-items-center rounded-xl px-3 transition-transform hover:-translate-y-0.5"
                    >
                      {logo ? (
                        <img
                          src={logo}
                          alt={brand.name}
                          loading="lazy"
                          className={cn(
                            // One light colour for all; the gold glow is added after the recolouring.
                            'w-auto opacity-80 transition-[opacity,filter] [filter:brightness(0)_invert(1)] group-hover:opacity-100 group-hover:[filter:brightness(0)_invert(1)_drop-shadow(0_0_10px_rgb(231_209_159/0.95))] group-focus-visible:opacity-100',
                            heights[brand.id],
                          )}
                        />
                      ) : (
                        <span className="font-accent text-lg text-white/80 transition-[color,text-shadow] group-hover:text-white group-hover:[text-shadow:0_0_12px_rgb(231_209_159/0.95)]">
                          {brand.name}
                        </span>
                      )}
                    </Link>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </Container>
      </div>
    </section>
  )
}
