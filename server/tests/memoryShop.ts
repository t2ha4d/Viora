import { itemKey, priceCart, type Item, type Price } from '../src/shop/pricing.js'
import { combine, type OrderRecord, type ShopStore } from '../src/shop/store.js'

export const testPrices: Price[] = [
  { productId: 'p1', ml: 50, priceCents: 120_00, name: 'One', brand: 'House' },
  { productId: 'p1', ml: 100, priceCents: 165_00, name: 'One', brand: 'House' },
  { productId: 'p2', ml: 50, priceCents: 65_00, name: 'Two', brand: 'House' },
]

/** An in-memory stand-in for the database, with the same rules. */
export function memoryShop(): ShopStore {
  const carts = new Map<string, Item[]>()
  const orders: (OrderRecord & { userId: string })[] = []
  const sold = new Set(testPrices.map(itemKey))
  const cartOf = (userId: string) => carts.get(userId) ?? []

  const save = async (userId: string, items: Item[]) => {
    const kept = combine([], items).filter((i) => sold.has(itemKey(i)))
    carts.set(userId, kept)
    return kept
  }

  return {
    prices: async (items) => testPrices.filter((p) => items.some((i) => itemKey(i) === itemKey(p))),
    findPromo: async (code) => (code === 'VIORA10' ? { code, percent: 10 } : null),
    getCart: async (userId) => cartOf(userId),
    saveCart: save,
    mergeCart: (userId, items) => save(userId, combine(cartOf(userId), items)),
    async placeOrder(userId, promo) {
      const priced = priceCart(cartOf(userId), testPrices, promo)
      if (priced.subtotalCents === 0) return null
      const order = {
        ...priced,
        userId,
        id: orders.length + 1,
        createdAt: new Date(),
        promoCode: promo?.code ?? null,
        items: priced.lines.map((l) => ({
          name: l.price!.name,
          brand: l.price!.brand,
          ml: l.ml,
          quantity: l.quantity,
          unitCents: l.price!.priceCents,
        })),
      }
      orders.push(order)
      carts.delete(userId)
      return order
    },
    listOrders: async (userId) => orders.filter((o) => o.userId === userId).reverse(),
  }
}
