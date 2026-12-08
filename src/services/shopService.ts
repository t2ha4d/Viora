import { buildLines, FREE_SHIPPING_THRESHOLD, summarize } from '@/lib/cart'
import type { CartItem } from '@/types'
import { API_BASE_URL } from './config'
import { ApiError } from './errors'
import { getJson, postJson, putJson } from './http'
import { productService } from './productService'
import { promoService, type Promo } from './promoService'

/** What a cart costs. With the API, the server works all of this out. */
export interface Quote {
  /** One per cart item. A price of zero means it is no longer sold. */
  lines: (CartItem & { unitPrice: number; lineTotal: number })[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  freeShippingFrom: number
  promo: Promo | null
}

export interface Order {
  id: number
  createdAt: string
  promoCode: string | null
  subtotal: number
  discount: number
  shipping: number
  total: number
  items: { name: string; brand: string; ml: number; quantity: number; unitPrice: number }[]
}

export interface ShopService {
  /** Whether carts and orders are kept by a server. */
  online: boolean
  quote(items: CartItem[], promoCode?: string): Promise<Quote>
  loadCart(): Promise<CartItem[]>
  saveCart(items: CartItem[]): Promise<CartItem[]>
  mergeCart(items: CartItem[]): Promise<CartItem[]>
  placeOrder(promoCode?: string): Promise<Order>
  orders(): Promise<Order[]>
}

const noOrders = () =>
  Promise.reject(new ApiError('This is a demo store, so no payment or order is processed.'))

// Without an API the cart stays in the browser and there are no orders.
const localShopService: ShopService = {
  online: false,
  async quote(items, promoCode) {
    const products = await productService.getProductsByIds([
      ...new Set(items.map((i) => i.productId)),
    ])
    const promo = promoCode ? await promoService.validate(promoCode).catch(() => null) : null
    const lines = buildLines(items, products)
    return {
      lines: lines.map((l) => ({
        ...l.item,
        unitPrice: l.size?.price ?? 0,
        lineTotal: l.lineTotal,
      })),
      ...summarize(lines, promo?.percent),
      freeShippingFrom: FREE_SHIPPING_THRESHOLD,
      promo,
    }
  },
  loadCart: noOrders,
  saveCart: noOrders,
  mergeCart: noOrders,
  placeOrder: noOrders,
  orders: () => Promise.resolve([]),
}

interface CartResponse {
  items: CartItem[]
}

export const apiShopService: ShopService = {
  online: true,
  // Only what and how many is sent; prices are the server's business.
  quote: (items, promoCode) => postJson<Quote>('/quote', { items, promoCode }),
  loadCart: async () => (await getJson<CartResponse>('/cart')).items,
  saveCart: async (items) => (await putJson<CartResponse>('/cart', { items })).items,
  mergeCart: async (items) => (await postJson<CartResponse>('/cart/merge', { items })).items,
  placeOrder: async (promoCode) =>
    (await postJson<{ order: Order }>('/orders', { promoCode })).order,
  orders: async () => (await getJson<{ orders: Order[] }>('/orders')).orders,
}

export const shopService: ShopService = API_BASE_URL ? apiShopService : localShopService
