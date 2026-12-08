import { X } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { ProductImage } from '@/components/product/ProductImage'
import { Button, ButtonLink } from '@/components/ui/Button'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { useProductsByIds } from '@/hooks/useCatalog'
import { useQuote } from '@/hooks/useQuote'
import { buildLines } from '@/lib/cart'
import { formatPrice } from '@/lib/format'
import { useCartDrawer } from '@/store/cartDrawerStore'
import { useCartStore } from '@/store/cartStore'

/**
 * Side cart shown after adding a product. A native modal <dialog> provides the focus trap,
 * Escape to close, an inert page behind and focus returning to the button that opened it.
 */
export function CartDrawer() {
  const ref = useRef<HTMLDialogElement>(null)
  const { open, hide } = useCartDrawer()
  const { pathname } = useLocation()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Following a link out of the drawer closes it.
  useEffect(() => hide, [pathname, hide])

  return (
    <dialog
      ref={ref}
      aria-labelledby="drawer-title"
      onClose={hide}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(e) => e.target === e.currentTarget && hide()}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-md translate-x-full bg-ivory p-0 text-night-900 shadow-2xl transition-[translate,transform,overlay,display] transition-discrete duration-(--motion-base) backdrop:bg-night-900/0 backdrop:transition-[background-color,overlay,display] backdrop:transition-discrete backdrop:duration-(--motion-base) open:translate-x-0 open:backdrop:bg-night-900/60 starting:open:translate-x-full starting:open:backdrop:bg-night-900/0"
    >
      <DrawerContent />
    </dialog>
  )
}

function DrawerContent() {
  const hide = useCartDrawer((s) => s.hide)
  const items = useCartStore((s) => s.items)
  const { setQuantity, removeItem } = useCartStore.getState()
  const ids = useMemo(() => [...new Set(items.map((i) => i.productId))], [items])
  const { data: products } = useProductsByIds(ids)
  const { data: quote } = useQuote(items)
  const lines = buildLines(items, products ?? [])
  const subtotal = items.length > 0 ? quote?.subtotal : 0

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gold-300/70 px-5 py-3">
        <h2 id="drawer-title" className="text-2xl">
          Your cart
        </h2>
        <button
          type="button"
          onClick={hide}
          aria-label="Close cart"
          className="grid size-11 place-items-center rounded-full hover:bg-gold-100"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      {items.length === 0 ? (
        <p className="flex-1 p-8 text-center text-neutral-700">Your cart is empty.</p>
      ) : (
        <ul className="flex-1 divide-y divide-gold-300/60 overflow-y-auto px-5">
          {lines.map(({ item, product }) => {
            const lineTotal = quote?.lines.find(
              (l) => l.productId === item.productId && l.ml === item.ml,
            )?.lineTotal
            return product ? (
              <li key={`${item.productId}-${item.ml}`} className="flex animate-fade-up gap-4 py-4">
                <ProductImage
                  product={product}
                  sizes="80px"
                  className="size-20 shrink-0 rounded-xl border border-gold-300/50 bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3">
                    <p className="font-semibold leading-snug">{product.name}</p>
                    <p className="font-semibold">
                      {lineTotal === undefined ? '…' : formatPrice(lineTotal)}
                    </p>
                  </div>
                  <p className="text-sm text-neutral-700">
                    {product.brand.name} · {item.ml} ml
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <QuantityStepper
                      value={item.quantity}
                      label={`${product.name}, ${item.ml} ml`}
                      onChange={(q) => setQuantity(item.productId, item.ml, q)}
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.ml)}
                      className="min-h-11 px-2 text-sm text-neutral-700 underline underline-offset-4 hover:text-red-700"
                    >
                      Remove<span className="sr-only"> {product.name}</span>
                    </button>
                  </div>
                </div>
              </li>
            ) : null
          })}
        </ul>
      )}

      <div className="space-y-3 border-t border-gold-300/70 p-5">
        <p className="flex justify-between text-lg font-semibold">
          <span>Subtotal</span>
          <span>{subtotal === undefined ? '…' : formatPrice(subtotal)}</span>
        </p>
        <ButtonLink to="/cart" size="lg" className="w-full" onClick={hide}>
          View cart
        </ButtonLink>
        <Button variant="ghost" className="w-full" onClick={hide}>
          Continue shopping
        </Button>
      </div>
    </div>
  )
}
