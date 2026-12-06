import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { FragranceNotes } from '@/components/product/FragranceNotes'
import { ProductCard } from '@/components/product/ProductCard'
import { SizeSelector } from '@/components/product/SizeSelector'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { Rating } from '@/components/ui/Rating'
import { brandsById } from '@/data/brands'
import { products } from '@/data/products'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { findProduct, relatedProducts } from '@/lib/catalog'
import { formatPrice } from '@/lib/format'
import { getProductImage } from '@/lib/productImage'
import { useCartStore } from '@/store/cartStore'
import type { Product } from '@/types'
import NotFoundPage from './NotFoundPage'

const genderLabel = { men: 'For him', women: 'For her', unisex: 'Unisex' } as const

function ProductDetail({ product }: { product: Product }) {
  const brand = brandsById[product.brandId]
  const [ml, setMl] = useState(product.sizes[0].ml)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const addItem = useCartStore((state) => state.addItem)
  const size = product.sizes.find((s) => s.ml === ml) ?? product.sizes[0]
  const related = relatedProducts(products, product)

  useDocumentTitle(`${brand.name} ${product.name}`)

  return (
    <>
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
        <div className="self-start overflow-hidden rounded-3xl border border-gold-300/70 bg-white p-8 sm:p-12">
          <img
            src={getProductImage(product.slug)}
            alt={`${brand.name} ${product.name} ${product.concentration} bottle`}
            width={500}
            height={500}
            fetchPriority="high"
            className="mx-auto aspect-square w-full max-w-md object-contain"
          />
        </div>

        <div>
          <Link
            to={`/collection?brand=${brand.id}`}
            className="text-sm font-semibold uppercase tracking-widest text-gold-800 hover:underline"
          >
            {brand.name}
          </Link>
          <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-2 text-neutral-700">
            {product.concentration} · {product.family} · {genderLabel[product.gender]}
          </p>
          <div className="mt-3">
            <Rating value={product.rating} count={product.reviewCount} />
          </div>

          <p className="mt-6 text-3xl font-semibold" aria-live="polite">
            <span className="sr-only">Price: </span>
            {formatPrice(size.price)}
            <span className="ml-2 text-base font-normal text-neutral-600">for {size.ml} ml</span>
          </p>

          <p className="mt-6 leading-relaxed text-neutral-800">{product.description}</p>

          <div className="mt-8">
            <SizeSelector
              sizes={product.sizes}
              value={ml}
              onChange={(v) => {
                setMl(v)
                setAdded(false)
              }}
            />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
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
              {related.map((p) => (
                <li key={p.id} className="flex">
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  )
}

export default function ProductPage() {
  const { slug = '' } = useParams()
  const product = findProduct(products, slug)

  // Keyed by slug so the selected size resets when navigating between products.
  return product ? <ProductDetail key={product.slug} product={product} /> : <NotFoundPage />
}
