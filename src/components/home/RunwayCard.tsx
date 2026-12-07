import type { CSSProperties, PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { ProductImage } from '@/components/product/ProductImage'
import { Rating } from '@/components/ui/Rating'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/format'
import { hasWhiteBackground } from '@/lib/productImage'
import { scentColor } from '@/lib/scentColor'
import type { Product } from '@/types'

/** How far the card leans towards the pointer, in degrees. */
const TILT = 7

function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const card = event.currentTarget
  const box = card.getBoundingClientRect()
  const x = (event.clientX - box.left) / box.width - 0.5
  const y = (event.clientY - box.top) / box.height - 0.5
  card.style.setProperty('--tilt-x', `${(-y * TILT).toFixed(2)}deg`)
  card.style.setProperty('--tilt-y', `${(x * TILT).toFixed(2)}deg`)
}

function untilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--tilt-x')
  event.currentTarget.style.removeProperty('--tilt-y')
}

/** The home page's showpiece card. The Collection page keeps its own, quieter ProductCard. */
export function RunwayCard({ product }: { product: Product }) {
  const fromPrice = Math.min(...product.sizes.map((s) => s.price))
  const { top, heart, base } = product.notes
  const notes = [top[0], heart[0], base[0]].filter(Boolean)

  return (
    <article
      onPointerMove={tilt}
      onPointerLeave={untilt}
      style={{ '--scent': scentColor(product.slug) } as CSSProperties}
      className="runway-card relative flex w-full flex-col rounded-2xl border border-gold-300/70 bg-white"
    >
      <div className="relative aspect-[6/5]">
        <span aria-hidden="true" className="runway-glow absolute inset-0" />
        {/* A photo with a white background is blended away, but only inside its card: it must not
            rise over the edge, where the white would show. */}
        <div
          className={cn(
            'runway-bottle absolute inset-3',
            hasWhiteBackground(product.slug) && 'runway-bottle-flat mix-blend-multiply',
          )}
        >
          <ProductImage
            product={product}
            sizes="(min-width: 1024px) 300px, 60vw"
            loading="lazy"
            className="size-full object-contain"
          />
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-night-900 px-3 py-1 text-xs font-semibold tracking-wide text-ivory">
          New
        </span>
        <ul
          aria-label="Notes"
          className="runway-notes absolute inset-x-2 bottom-1.5 flex justify-center gap-2 text-xs font-semibold text-gold-900"
        >
          {notes.map((note, i) => (
            <li key={note} className="flex gap-2 whitespace-nowrap">
              {i > 0 && <span aria-hidden="true">·</span>}
              {note}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-gold-300/50 p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-900">
          {product.brand.name}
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
        <p className="text-sm text-neutral-700">{product.concentration}</p>
        <div className="mt-auto flex items-end justify-between pt-2">
          <Rating value={product.rating} showValue={false} />
          <p className="text-base font-semibold">
            <span className="mr-1 text-xs font-normal text-neutral-700">From</span>
            {formatPrice(fromPrice)}
          </p>
        </div>
      </div>
    </article>
  )
}
