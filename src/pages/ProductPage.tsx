import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { FragranceNotes } from '@/components/product/FragranceNotes'
import { ProductImage } from '@/components/product/ProductImage'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductZoom } from '@/components/product/ProductZoom'
import { SizeSelector } from '@/components/product/SizeSelector'
import { Reveal } from '@/components/motion/Reveal'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { Rating } from '@/components/ui/Rating'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProduct, useRelatedProducts } from '@/hooks/useCatalog'
import { JsonLd } from '@/components/seo/JsonLd'
import { usePageMeta } from '@/hooks/usePageMeta'
import { absoluteUrl } from '@/lib/site'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import { enterDelay, staggerDelay } from '@/lib/motion'
import { useCartDrawer } from '@/store/cartDrawerStore'
import { useCartStore } from '@/store/cartStore'
import type { Product } from '@/types'
import NotFoundPage from './NotFoundPage'

// Photos with a white background instead of a transparent one. Multiplying them with the page
// colour hides the white square until the files are replaced.
const WHITE_BACKGROUND = new Set(['burberry-her-elixir'])

const genderLabel = { men: 'For him', women: 'For her', unisex: 'Unisex' } as const

/** From 82% for the smallest size up to 100% for the largest. */
function bottleScale(product: Product, ml: number) {
  const index = product.sizes.findIndex((s) => s.ml === ml)
  const last = product.sizes.length - 1
  return last > 0 ? 0.82 + (0.18 * index) / last : 1
}

function ProductDetail({ product }: { product: Product }) {
  const brand = product.brand
  const [ml, setMl] = useState(product.sizes[0].ml)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const addItem = useCartStore((state) => state.addItem)
  const showCart = useCartDrawer((state) => state.show)
  const size = product.sizes.find((s) => s.ml === ml) ?? product.sizes[0]
  const { data: related = [] } = useRelatedProducts(product)

  const image = product.image
  const prices = product.sizes.map((s) => s.price)

  usePageMeta({
    title: `${brand.name} ${product.name} ${product.concentration}`,
    description: `${product.description} Available in ${product.sizes.map((s) => `${s.ml} ml`).join(', ')}.`,
    image,
    type: 'product',
  })

  return (
    <>
      {/* No aggregateRating: the demo ratings are invented, so they must not be marked up as real reviews. */}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Product',
              name: `${brand.name} ${product.name}`,
              description: product.description,
              image: absoluteUrl(image),
              brand: { '@type': 'Brand', name: brand.name },
              category: product.concentration,
              offers: {
                '@type': 'AggregateOffer',
                priceCurrency: 'USD',
                lowPrice: Math.min(...prices),
                highPrice: Math.max(...prices),
                offerCount: prices.length,
                availability: 'https://schema.org/InStock',
                url: absoluteUrl(`/product/${product.slug}`),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { name: 'Home', path: '/' },
                { name: 'Collection', path: '/collection' },
                { name: brand.name, path: `/collection?brand=${brand.id}` },
                { name: product.name, path: `/product/${product.slug}` },
              ].map((c, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: c.name,
                item: absoluteUrl(c.path),
              })),
            },
          ],
        }}
      />
      <Container className="pb-6 pt-8">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Collection', to: '/collection' },
            { label: brand.name, to: `/collection?brand=${brand.id}` },
            { label: product.name },
          ]}
        />
      </Container>

      <Container className="grid gap-10 pb-16 lg:grid-cols-2 lg:gap-16">
        {/* No frame: the bottle stands directly on the page. */}
        <div className="animate-rise self-start">
          <ProductZoom className="mx-auto w-full max-w-md bg-ivory">
            <ProductImage
              product={product}
              sizes="(min-width: 1024px) 448px, 90vw"
              alt={`${brand.name} ${product.name} ${product.concentration} bottle`}
              fetchPriority="high"
              className={cn(
                'aspect-square w-full object-contain transition-transform duration-(--motion-base)',
                WHITE_BACKGROUND.has(product.slug) && 'mix-blend-multiply',
              )}
              // The bottle grows and shrinks with the chosen size.
              style={{ transform: `scale(${bottleScale(product, size.ml)})` }}
            />
          </ProductZoom>
          <p aria-hidden="true" className="mt-3 text-center text-sm text-neutral-600">
            <span className="pointer-coarse:hidden">Hover to zoom</span>
            <span className="hidden pointer-coarse:inline">Tap to zoom, drag to look around</span>
          </p>
        </div>

        <div>
          <Link
            to={`/collection?brand=${brand.id}`}
            className="text-sm font-semibold uppercase tracking-widest text-gold-800 hover:underline"
          >
            {brand.name}
          </Link>
          <h1 className="mt-2 animate-rise text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-2 animate-fade-up text-neutral-700" style={enterDelay(1)}>
            {product.concentration} · {product.family} · {genderLabel[product.gender]}
          </p>
          <div className="mt-3 animate-fade-up" style={enterDelay(2)}>
            <Rating value={product.rating} count={product.reviewCount} />
          </div>

          <p className="mt-6 text-3xl font-semibold" aria-live="polite">
            <span className="sr-only">Price: </span>
            <span key={size.ml} className="inline-block animate-fade-up">
              {formatPrice(size.price)}
              <span className="ml-2 text-base font-normal text-neutral-600">for {size.ml} ml</span>
            </span>
          </p>

          <p
            className="mt-6 animate-fade-up leading-relaxed text-neutral-800"
            style={enterDelay(3)}
          >
            {product.description}
          </p>

          <div className="mt-8 animate-fade-up" style={enterDelay(4)}>
            <SizeSelector
              sizes={product.sizes}
              value={ml}
              onChange={(v) => {
                setMl(v)
                setAdded(false)
              }}
            />
          </div>

          <div
            className="mt-8 flex animate-fade-up flex-wrap items-center gap-4"
            style={enterDelay(5)}
          >
            <QuantityStepper
              value={quantity}
              label={product.name}
              onChange={(v) => {
                setQuantity(v)
                setAdded(false)
              }}
            />
            <Button
              size="lg"
              className="flex-1 sm:flex-none sm:min-w-64"
              onClick={() => {
                addItem(product.id, ml, quantity)
                setAdded(true)
                showCart()
              }}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              Add to cart · {formatPrice(size.price * quantity)}
            </Button>
          </div>
          <p role="status" className="mt-3 min-h-6 text-sm font-medium text-gold-800">
            {added && (
              <>
                Added to your cart.{' '}
                <Link to="/cart" className="underline underline-offset-4">
                  View cart
                </Link>
              </>
            )}
          </p>

          <section aria-labelledby="notes-title" className="mt-10">
            <h2 id="notes-title" className="mb-4 text-2xl">
              Fragrance notes
            </h2>
            <FragranceNotes notes={product.notes} />
          </section>
        </div>
      </Container>

      {related.length > 0 && (
        <section
          aria-labelledby="related-title"
          className="border-t border-gold-300/70 bg-white py-16"
        >
          <Container>
            <h2 id="related-title" className="mb-8 text-center text-4xl">
              You may also like
            </h2>
            <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((p, i) => (
                <li key={p.id} className="flex">
                  <Reveal className="flex w-full" delay={staggerDelay(i)}>
                    <ProductCard product={p} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  )
}

function ProductPageSkeleton() {
  return (
    <Container
      className="grid gap-10 py-12 lg:grid-cols-2 lg:gap-16"
      role="status"
      aria-label="Loading product"
    >
      <Skeleton className="aspect-square rounded-3xl" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-24 w-full" />
        <div className="flex gap-3 pt-4">
          <Skeleton className="h-16 w-24 rounded-xl" />
          <Skeleton className="h-16 w-24 rounded-xl" />
        </div>
      </div>
    </Container>
  )
}

export default function ProductPage() {
  const { slug = '' } = useParams()
  const { data: product, isPending, isError, refetch } = useProduct(slug)

  if (isPending) return <ProductPageSkeleton />
  if (isError) {
    return (
      <Container className="py-16">
        <ErrorMessage onRetry={() => void refetch()} />
      </Container>
    )
  }
  if (!product) return <NotFoundPage />

  // Keyed by slug so the selected size resets when navigating between products.
  return <ProductDetail key={product.slug} product={product} />
}
