import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Reveal } from '@/components/motion/Reveal'
import { ProductCard } from '@/components/product/ProductCard'
import { Container } from '@/components/ui/Container'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { useBrands, useProducts } from '@/hooks/useCatalog'
import { usePageMeta } from '@/hooks/usePageMeta'
import { brandLogoHeight, getBrandLogo } from '@/lib/brandLogo'
import { staggerDelay } from '@/lib/motion'

/** The house's logo, with its name as the heading text for screen readers. */
function BrandHeading({ id, name }: { id: string; name: string }) {
  const logo = getBrandLogo(id)
  if (!logo) {
    return (
      <h2 id={`${id}-title`} className="text-4xl sm:text-5xl">
        {name}
      </h2>
    )
  }
  return (
    <h2 id={`${id}-title`} className="flex min-h-16 items-end">
      <span className="sr-only">{name}</span>
      <img
        src={logo}
        alt=""
        loading="lazy"
        style={{ height: brandLogoHeight(id, 1.7) }}
        className="w-auto max-w-full object-contain object-left"
      />
    </h2>
  )
}

export default function BrandsPage() {
  const { data: brands = [], isError: brandsError, refetch: refetchBrands } = useBrands()
  const { data: products, isPending, isError, refetch } = useProducts()
  const { hash } = useLocation()
  const loaded = brands.length > 0

  // Sections only exist once the brands have loaded, so jump to a #brand anchor after that.
  useEffect(() => {
    if (loaded && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [loaded, hash])

  usePageMeta({
    title: 'Brands',
    description:
      'Explore the fragrance houses at Viora: Dior, Chanel, Givenchy, Yves Saint Laurent, Hugo Boss, Burberry, Gucci and Jean Paul Gaultier.',
  })

  return (
    <>
      <section className="on-dark -mt-(--header-h) bg-night-900 pb-12 pt-[calc(var(--header-h)+2rem)] text-center sm:pb-16">
        <Container>
          <h1 className="text-5xl text-gold-500 sm:text-6xl">Our brands</h1>
          <p className="mx-auto mt-3 max-w-lg text-gold-100">
            A luxurious experience with the most famous names in the world of perfume.
          </p>
          <nav aria-label="Jump to a brand" className="mt-8">
            <ul className="flex flex-wrap justify-center gap-2">
              {brands.map((b) => (
                <li key={b.id}>
                  <a
                    href={`#${b.id}`}
                    className="inline-block rounded-full border border-gold-500/60 px-4 py-1.5 text-sm text-gold-300 transition-colors hover:bg-gold-500 hover:text-night-900"
                  >
                    {b.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </section>

      <Container className="divide-y divide-gold-300/70">
        {(isError || brandsError) && (
          <div className="py-14">
            <ErrorMessage
              onRetry={() => {
                void refetch()
                void refetchBrands()
              }}
            />
          </div>
        )}
        {brands.map((b) => {
          const items = (products ?? []).filter((p) => p.brandId === b.id)
          return (
            <section key={b.id} id={b.id} aria-labelledby={`${b.id}-title`} className="py-14">
              <Reveal className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <BrandHeading id={b.id} name={b.name} />
                  <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-gold-800">
                    {b.country} · Est. {b.founded}
                  </p>
                  <p className="mt-3 max-w-xl text-neutral-700">{b.tagline}</p>
                </div>
                <Link
                  to={`/collection?brand=${b.id}`}
                  className="inline-flex shrink-0 items-center gap-2 font-semibold text-gold-800 underline-offset-4 hover:underline"
                >
                  Shop {b.name}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </Reveal>
              <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {isPending
                  ? Array.from({ length: 3 }, (_, i) => (
                      <li key={i} className="flex">
                        <ProductCardSkeleton />
                      </li>
                    ))
                  : items.map((p, i) => (
                      <li key={p.id} className="flex">
                        <Reveal className="flex w-full" delay={staggerDelay(i)}>
                          <ProductCard product={p} />
                        </Reveal>
                      </li>
                    ))}
              </ul>
            </section>
          )
        })}
      </Container>
    </>
  )
}
