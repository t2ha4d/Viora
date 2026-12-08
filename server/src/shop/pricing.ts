// The only place money is worked out. Everything is in whole cents.
export const MAX_QUANTITY = 10
export const FREE_SHIPPING_CENTS = 150_00
export const SHIPPING_CENTS = 9_00

export interface Item {
  productId: string
  ml: number
  quantity: number
}

export interface Promo {
  code: string
  percent: number
}

/** What the database says about one size of one product. */
export interface Price {
  productId: string
  ml: number
  priceCents: number
  name: string
  brand: string
}

export const itemKey = (item: { productId: string; ml: number }) => `${item.productId}:${item.ml}`

export function priceCart(items: Item[], prices: Price[], promo: Promo | null) {
  const byKey = new Map(prices.map((p) => [itemKey(p), p]))
  const lines = items.map((item) => {
    const price = byKey.get(itemKey(item))
    return { ...item, price, lineCents: price ? price.priceCents * item.quantity : 0 }
  })
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineCents, 0)
  // Free shipping is judged before the discount, so a code never takes it away.
  const shippingCents =
    subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS
  // Rounded to whole dollars, like every price shown, so the summary always adds up.
  const discountCents = Math.round((subtotalCents * (promo?.percent ?? 0)) / 100 / 100) * 100
  return {
    lines,
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents: subtotalCents - discountCents + shippingCents,
  }
}
