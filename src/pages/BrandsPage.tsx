import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProductCard } from '@/components/product/ProductCard'
import { Container } from '@/components/ui/Container'
import { brands } from '@/data/brands'
import { products } from '@/data/products'
import { usePageMeta } from '@/hooks/usePageMeta'

export default function BrandsPage() {
  usePageMeta({
    title: 'Brands',
    description:
      'Explore the fragrance houses at Viora: Dior, Chanel, Givenchy, Yves Saint Laurent, Hugo Boss, Burberry, Gucci and Jean Paul Gaultier.',
  })

  return (
    <>
      <section className="on-dark bg-night-900 py-12 text-center sm:py-16">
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
        {brands.map((b) => {
          const items = products.filter((p) => p.brandId === b.id)
          return (
            <section
              key={b.id}
              id={b.id}
              aria-labelledby={`${b.id}-title`}
              className="scroll-mt-24 py-14"
            >
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 id={`${b.id}-title`} className="text-4xl sm:text-5xl">
                    {b.name}
                  </h2>
                  <p className="mt-1 text-sm font-semibold uppercase tracking-widest text-gold-800">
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
              </div>
              <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {items.map((p) => (
                  <li key={p.id} className="flex">
                    <ProductCard product={p} />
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
