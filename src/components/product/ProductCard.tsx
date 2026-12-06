import { Link } from 'react-router-dom'
import { Rating } from '@/components/ui/Rating'
import { brandsById } from '@/data/brands'
import { formatPrice } from '@/lib/format'
import { getProductImage } from '@/lib/productImage'
import type { Product } from '@/types'

export function ProductCard({ product }: { product: Product }) {
  const brand = brandsById[product.brandId]
  const fromPrice = Math.min(...product.sizes.map((s) => s.price))

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-gold-300/70 bg-white transition-shadow duration-300 hover:shadow-xl hover:shadow-gold-500/20 focus-within:shadow-xl focus-within:shadow-gold-500/20">
      <div className="relative aspect-square overflow-hidden bg-white p-6">
        <img
          src={getProductImage(product.slug)}
          alt=""
          width={500}
          height={500}
          loading="lazy"
          className="size-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
        {product.isNew && (
          <span className="absolute left-3 top-3 rounded-full bg-night-900 px-3 py-1 text-xs font-semibold tracking-wide text-gold-300">
            New
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-gold-300/50 p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-800">
          {brand.name}
        </p>
        <h3 className="font-sans text-base font-semibold leading-snug">
          <Link
            to={`/product/${product.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {product.name}
            <span className="sr-only">, {product.concentration}</span>
          </Link>
        </h3>
        <p className="text-sm text-neutral-600">{product.concentration}</p>
        <div className="mt-auto flex flex-col items-start gap-1 pt-3 sm:flex-row sm:items-end sm:justify-between">
          <Rating value={product.rating} showValue={false} />
          <p className="text-base font-semibold">
            <span className="mr-1 text-xs font-normal text-neutral-600">From</span>
            {formatPrice(fromPrice)}
          </p>
        </div>
      </div>
    </article>
  )
}
