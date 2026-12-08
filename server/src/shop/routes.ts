import { Router, type Request, type Response } from 'express'
import { z } from 'zod'
import type { AuthStore } from '../auth/store.js'
import { parse, privateRoute, sessionUser } from '../guards.js'
import { FREE_SHIPPING_CENTS, MAX_QUANTITY, priceCart, type Promo } from './pricing.js'
import type { OrderRecord, ShopStore } from './store.js'

export interface ShopOptions {
  store: ShopStore
  auth: AuthStore
  origins: string[]
}

// Only what and how many. A price sent by the browser is not part of the shape, so it is dropped.
const items = z
  .array(
    z.object({
      productId: z.string().min(1).max(40),
      ml: z.number().int().positive().max(10_000),
      quantity: z.number().int().min(1).max(MAX_QUANTITY),
    }),
    'Invalid cart.',
  )
  .max(100, 'That cart is too large.')
const promoCode = z.string().trim().toUpperCase().max(30).optional()

const cartBody = z.object({ items })
const quoteBody = z.object({ items, promoCode })
const orderBody = z.object({ promoCode })

const dollars = (cents: number) => cents / 100

const toOrderDto = (order: OrderRecord) => ({
  id: order.id,
  createdAt: order.createdAt.toISOString(),
  promoCode: order.promoCode,
  subtotal: dollars(order.subtotalCents),
  discount: dollars(order.discountCents),
  shipping: dollars(order.shippingCents),
  total: dollars(order.totalCents),
  items: order.items.map(({ name, brand, ml, quantity, unitCents }) => ({
    name,
    brand,
    ml,
    quantity,
    unitPrice: dollars(unitCents),
  })),
})

export function shopRoutes({ store, auth, origins }: ShopOptions) {
  const router = Router()
  const guard = privateRoute(origins)

  /** The logged in user's id, or answers 401 and returns undefined. */
  async function owner(req: Request, res: Response) {
    const user = await sessionUser(auth, req)
    if (user) return user.id
    res.status(401).json({ message: 'Please log in again.' })
  }

  const findPromo = async (code: string | undefined): Promise<Promo | null> => {
    const promo = code ? await store.findPromo(code) : null
    return promo && { code: promo.code, percent: promo.percent }
  }

  // Open to visitors: it reads prices and saves nothing.
  router.post('/quote', guard, async (req: Request, res: Response) => {
    const body = parse(quoteBody, req, res)
    if (!body) return
    const promo = await findPromo(body.promoCode)
    const priced = priceCart(body.items, await store.prices(body.items), promo)
    res.json({
      lines: priced.lines.map((l) => ({
        productId: l.productId,
        ml: l.ml,
        quantity: l.quantity,
        unitPrice: l.price ? dollars(l.price.priceCents) : 0,
        lineTotal: dollars(l.lineCents),
      })),
      subtotal: dollars(priced.subtotalCents),
      discount: dollars(priced.discountCents),
      shipping: dollars(priced.shippingCents),
      total: dollars(priced.totalCents),
      freeShippingFrom: dollars(FREE_SHIPPING_CENTS),
      promo,
    })
  })

  router.get('/cart', guard, async (req: Request, res: Response) => {
    const userId = await owner(req, res)
    if (userId) res.json({ items: await store.getCart(userId) })
  })

  router.put('/cart', guard, async (req: Request, res: Response) => {
    const userId = await owner(req, res)
    const body = userId && parse(cartBody, req, res)
    if (userId && body) res.json({ items: await store.saveCart(userId, body.items) })
  })

  router.post('/cart/merge', guard, async (req: Request, res: Response) => {
    const userId = await owner(req, res)
    const body = userId && parse(cartBody, req, res)
    if (userId && body) res.json({ items: await store.mergeCart(userId, body.items) })
  })

  router.get('/orders', guard, async (req: Request, res: Response) => {
    const userId = await owner(req, res)
    if (userId) res.json({ orders: (await store.listOrders(userId)).map(toOrderDto) })
  })

  // A demo order: there is no payment step and no card field anywhere.
  router.post('/orders', guard, async (req: Request, res: Response) => {
    const userId = await owner(req, res)
    const body = userId && parse(orderBody, req, res)
    if (!userId || !body) return
    const promo = await findPromo(body.promoCode)
    // Better to refuse than to place an order without the discount the visitor saw.
    if (body.promoCode && !promo)
      return void res.status(400).json({ message: 'That code is not valid.' })
    const order = await store.placeOrder(userId, promo)
    if (!order) return void res.status(409).json({ message: 'Your cart is empty.' })
    res.status(201).json({ order: toOrderDto(order) })
  })

  return router
}
