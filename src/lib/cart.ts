import { products } from '@/data/products'
import type { CartItem, Product, SizeOption } from '@/types'

export const MAX_QUANTITY = 10
export const FREE_SHIPPING_THRESHOLD = 150
export const FLAT_SHIPPING = 9

export interface CartLine {
  item: CartItem
  product: Product
  size: SizeOption
  lineTotal: number
}

/** Joins cart items with catalogue data. Prices always come from the catalogue, never from storage. */
export function buildLines(items: CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId)
    const size = product?.sizes.find((s) => s.ml === item.ml)
    if (!product || !size) return []
    return [{ item, product, size, lineTotal: size.price * item.quantity }]
  })
}

export function summarize(lines: CartLine[]) {
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0)
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING
  return { subtotal, shipping, total: subtotal + shipping }
}

export const clampQuantity = (q: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.floor(q)))

/** Cleans untrusted persisted data: drops unknown products or sizes, bad quantities and duplicates. */
export function sanitizeItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const clean: CartItem[] = []
  for (const entry of raw) {
    const { productId, ml, quantity } = (entry ?? {}) as Partial<CartItem>
    if (typeof productId !== 'string' || typeof ml !== 'number' || typeof quantity !== 'number')
      continue
    const key = `${productId}:${ml}`
    if (seen.has(key) || buildLines([{ productId, ml, quantity: 1 }]).length === 0) continue
    if (!Number.isFinite(quantity)) continue
    seen.add(key)
    clean.push({ productId, ml, quantity: clampQuantity(quantity) })
  }
  return clean
}
