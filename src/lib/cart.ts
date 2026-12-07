import type { CartItem, Product, SizeOption } from '@/types'

export const MAX_QUANTITY = 10
export const FREE_SHIPPING_THRESHOLD = 150
export const FLAT_SHIPPING = 9

export interface CartLine {
  item: CartItem
  /** Undefined when the product is no longer in the catalogue. */
  product?: Product
  size?: SizeOption
  /** Zero for unavailable lines, so they never count towards the total. */
  lineTotal: number
}

/** Joins cart items with catalogue data. Prices always come from the catalogue, never from storage. */
export function buildLines(items: CartItem[], products: Product[]): CartLine[] {
  return items.map((item) => {
    const product = products.find((p) => p.id === item.productId)
    const size = product?.sizes.find((s) => s.ml === item.ml)
    return { item, product, size, lineTotal: size ? size.price * item.quantity : 0 }
  })
}

export function summarize(lines: CartLine[], discountPercent = 0) {
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0)
  // Free shipping is judged before the discount, so a code never takes it away.
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING
  // Whole dollars, like every price shown, so the summary always adds up.
  const discount = Math.round((subtotal * discountPercent) / 100)
  return { subtotal, discount, shipping, total: subtotal - discount + shipping }
}

export const clampQuantity = (q: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.floor(q)))

/**
 * Cleans untrusted persisted data. It checks structure only (types, quantity range, duplicates);
 * whether a product still exists is decided later, by the product service.
 */
export function sanitizeItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const clean: CartItem[] = []
  for (const entry of raw) {
    const { productId, ml, quantity } = (entry ?? {}) as Partial<CartItem>
    if (typeof productId !== 'string' || !productId) continue
    if (typeof ml !== 'number' || !Number.isFinite(ml) || ml <= 0) continue
    if (typeof quantity !== 'number' || !Number.isFinite(quantity)) continue
    const key = `${productId}:${ml}`
    if (seen.has(key)) continue
    seen.add(key)
    clean.push({ productId, ml, quantity: clampQuantity(quantity) })
  }
  return clean
}
