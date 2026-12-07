import { useMemo, useState } from 'react'
import { ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PromoCode } from '@/components/cart/PromoCode'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductImage } from '@/components/product/ProductImage'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProducts, useProductsByIds } from '@/hooks/useCatalog'
import { usePageMeta } from '@/hooks/usePageMeta'
import { usePromo } from '@/hooks/usePromo'
import { buildLines, FREE_SHIPPING_THRESHOLD, summarize } from '@/lib/cart'
import { formatPrice } from '@/lib/format'
import { useCartStore } from '@/store/cartStore'

/** A few well-rated perfumes, so an empty cart is a starting point rather than a dead end. */
function CartSuggestions() {
  const { data: products = [] } = useProducts({ sort: 'rating' })
  if (products.length === 0) return null
  return (
    <section aria-labelledby="suggestions-title" className="mt-14">
      <h2 id="suggestions-title" className="mb-6 text-3xl">
        You may like
      </h2>
      <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-4 text-left sm:gap-6 lg:grid-cols-4">
        {products.slice(0, 4).map((product) => (
          <li key={product.id} className="flex">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function CartPage() {
  usePageMeta({ title: 'Your cart', noindex: true })
  const items = useCartStore((s) => s.items)
  const { setQuantity, removeItem, clear } = useCartStore.getState()
  const [notice, setNotice] = useState(false)

  const ids = useMemo(() => [...new Set(items.map((i) => i.productId))], [items])
  const { data: products, isPending, isError, refetch } = useProductsByIds(ids)

  const lines = useMemo(() => buildLines(items, products ?? []), [items, products])
  const promo = usePromo()
  const { subtotal, discount, shipping, total } = summarize(lines, promo?.percent)

  if (items.length === 0) {
    return (
      <Container className="animate-fade-up py-14 text-center">
        <ShoppingBag size={48} aria-hidden="true" className="mx-auto text-gold-700" />
        <h1 className="mt-6 text-4xl sm:text-5xl">Your cart is empty</h1>
        <p className="mx-auto mt-3 max-w-md text-neutral-700">
          Find a scent you love and it will show up here.
        </p>
        <ButtonLink to="/collection" size="lg" className="mt-8">
          Browse the collection
        </ButtonLink>
        <CartSuggestions />
      </Container>
    )
  }

  if (isError) {
    return (
      <Container className="py-12">
        <h1 className="mb-8 text-4xl sm:text-5xl">Your cart</h1>
        <ErrorMessage onRetry={() => void refetch()} />
      </Container>
    )
  }

  if (isPending) {
    return (
      <Container className="py-12" role="status" aria-label="Loading your cart">
        <h1 className="mb-8 text-4xl sm:text-5xl">Your cart</h1>
        <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </Container>
    )
  }

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal
  const canCheckout = subtotal > 0

  return (
    <Container className="py-12">
      <h1 className="mb-8 text-4xl sm:text-5xl">Your cart</h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <AnimatedList
          items={lines}
          itemKey={({ item }) => `${item.productId}-${item.ml}`}
          className="divide-y divide-gold-300/70 self-start overflow-hidden rounded-2xl border border-gold-300/70 bg-white"
          itemClassName="flex animate-fade-up gap-4 bg-white p-4 sm:gap-6 sm:p-6"
        >
          {({ item, product, size, lineTotal }) =>
            product && size ? (
              <>
                <Link
                  to={`/product/${product.slug}`}
                  className="size-24 shrink-0 overflow-hidden rounded-xl border border-gold-300/50 bg-white sm:size-32"
                  aria-hidden="true"
                  tabIndex={-1}
                >
                  <ProductImage
                    product={product}
                    sizes="(min-width: 640px) 128px, 96px"
                    loading="lazy"
                    className="size-full object-contain p-2"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-gold-800">
                        {product.brand.name}
                      </p>
                      <h2 className="font-sans text-lg font-semibold leading-snug">
                        <Link to={`/product/${product.slug}`} className="hover:underline">
                          {product.name}
                        </Link>
                      </h2>
                      <p className="text-sm text-neutral-700">
                        {product.concentration} · {item.ml} ml · {formatPrice(size.price)} each
                      </p>
                    </div>
                    <p className="font-semibold">{formatPrice(lineTotal)}</p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                    <QuantityStepper
                      value={item.quantity}
                      label={`${product.name}, ${item.ml} ml`}
                      onChange={(q) => setQuantity(item.productId, item.ml, q)}
                    />
                    <RemoveButton
                      label={`${product.name}, ${item.ml} ml`}
                      onClick={() => removeItem(item.productId, item.ml)}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
                <p className="text-neutral-700">
                  This item is no longer available and is not included in your total.
                </p>
                <RemoveButton
                  label="unavailable item"
                  onClick={() => removeItem(item.productId, item.ml)}
                />
              </div>
            )
          }
        </AnimatedList>

        <aside
          aria-labelledby="summary-title"
          className="self-start rounded-2xl border border-gold-300/70 bg-white p-6 lg:sticky lg:top-28"
        >
          <h2 id="summary-title" className="text-3xl">
            Order summary
          </h2>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            {promo && discount > 0 && (
              <div className="flex animate-fade-in justify-between text-gold-800">
                <dt>Discount ({promo.code})</dt>
                <dd>−{formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-gold-300/70 pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd key={total} className="animate-fade-in">
                {formatPrice(total)}
              </dd>
            </div>
          </dl>
          <PromoCode applied={promo} />
          {canCheckout && remaining > 0 && (
            <p className="mt-4 rounded-lg bg-gold-100 p-3 text-sm text-gold-900">
              Add {formatPrice(remaining)} more for free shipping.
            </p>
          )}
          <Button
            size="lg"
            className="mt-6 w-full"
            disabled={!canCheckout}
            onClick={() => setNotice(true)}
          >
            Checkout
          </Button>
          <p role="status" className="mt-3 text-sm text-neutral-700">
            {notice && 'This is a demo store, so no payment or order is processed.'}
          </p>
          <button
            type="button"
            onClick={clear}
            className="mt-4 w-full text-sm font-medium text-neutral-700 underline underline-offset-4 hover:text-red-700"
          >
            Empty cart
          </button>
        </aside>
      </div>
    </Container>
  )
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-neutral-700 hover:text-red-700"
    >
      <Trash2 size={16} aria-hidden="true" />
      Remove
      <span className="sr-only"> {label}</span>
    </button>
  )
}
