import type { Prisma, PrismaClient } from '../generated/prisma/client.js'
import { itemKey, MAX_QUANTITY, priceCart, type Item, type Price, type Promo } from './pricing.js'

export interface OrderRecord {
  id: number
  createdAt: Date
  promoCode: string | null
  subtotalCents: number
  discountCents: number
  shippingCents: number
  totalCents: number
  items: { name: string; brand: string; ml: number; quantity: number; unitCents: number }[]
}

/** Everything the shop routes need from the database. */
export interface ShopStore {
  prices(items: Item[]): Promise<Price[]>
  findPromo(code: string): Promise<Promo | null>
  getCart(userId: string): Promise<Item[]>
  /** Replaces the cart. Items the store does not sell are left out. */
  saveCart(userId: string, items: Item[]): Promise<Item[]>
  /** Adds a visitor's items to the saved cart. */
  mergeCart(userId: string, items: Item[]): Promise<Item[]>
  /** Turns the saved cart into an order and empties it. Null when there is nothing to order. */
  placeOrder(userId: string, promo: Promo | null): Promise<OrderRecord | null>
  /** Newest first. */
  listOrders(userId: string): Promise<OrderRecord[]>
}

/** One entry for each product size, within the allowed quantity. */
export function combine(saved: Item[], added: Item[]): Item[] {
  const result = new Map(saved.map((i) => [itemKey(i), i]))
  for (const item of added) {
    const existing = result.get(itemKey(item))?.quantity ?? 0
    result.set(itemKey(item), {
      ...item,
      quantity: Math.min(MAX_QUANTITY, existing + item.quantity),
    })
  }
  return [...result.values()]
}

const cartFields = { productId: true, ml: true, quantity: true } as const
const orderInclude = { items: { orderBy: { id: 'asc' } } } as const

export function prismaShopStore(prisma: PrismaClient): ShopStore {
  type Db = Prisma.TransactionClient

  const prices = async (db: Db, items: Item[]): Promise<Price[]> => {
    if (items.length === 0) return []
    const rows = await db.productSize.findMany({
      where: { OR: items.map(({ productId, ml }) => ({ productId, ml })) },
      include: { product: { include: { brand: true } } },
    })
    return rows.map((r) => ({
      productId: r.productId,
      ml: r.ml,
      priceCents: r.priceCents,
      name: r.product.name,
      brand: r.product.brand.name,
    }))
  }

  const readCart = (db: Db, userId: string) =>
    db.cartItem.findMany({ where: { userId }, select: cartFields, orderBy: { position: 'asc' } })

  /**
   * Runs one change to a cart at a time. The lock on the user's row makes a second request for
   * the same account wait, so a double click cannot create two orders.
   */
  const locked = <T>(userId: string, work: (tx: Db) => Promise<T>) =>
    prisma.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`
        return work(tx)
      },
      { timeout: 15_000, maxWait: 10_000 },
    )

  const writeCart = async (tx: Db, userId: string, items: Item[]) => {
    const sold = new Set((await prices(tx, items)).map(itemKey))
    const kept = items.filter((i) => sold.has(itemKey(i)))
    await tx.cartItem.deleteMany({ where: { userId } })
    await tx.cartItem.createMany({
      data: kept.map((item, position) => ({ ...item, userId, position })),
    })
    return kept
  }

  return {
    prices: (items) => prices(prisma, items),
    findPromo: (code) => prisma.promoCode.findUnique({ where: { code } }),
    getCart: (userId) => readCart(prisma, userId),
    saveCart: (userId, items) => locked(userId, (tx) => writeCart(tx, userId, combine([], items))),
    mergeCart: (userId, items) =>
      locked(userId, async (tx) =>
        writeCart(tx, userId, combine(await readCart(tx, userId), items)),
      ),
    placeOrder: (userId, promo) =>
      locked(userId, async (tx) => {
        const cart = await readCart(tx, userId)
        const priced = priceCart(cart, await prices(tx, cart), promo)
        const bought = priced.lines.flatMap((l) => (l.price ? [{ ...l, price: l.price }] : []))
        if (bought.length === 0) return null
        const order = await tx.order.create({
          data: {
            userId,
            promoCode: promo?.code ?? null,
            subtotalCents: priced.subtotalCents,
            discountCents: priced.discountCents,
            shippingCents: priced.shippingCents,
            totalCents: priced.totalCents,
            // Names and prices are copied, so an old order never changes with the catalogue.
            items: {
              create: bought.map((l) => ({
                productId: l.productId,
                name: l.price.name,
                brand: l.price.brand,
                ml: l.ml,
                quantity: l.quantity,
                unitCents: l.price.priceCents,
              })),
            },
          },
          include: orderInclude,
        })
        await tx.cartItem.deleteMany({ where: { userId } })
        return order
      }),
    listOrders: (userId) =>
      prisma.order.findMany({
        where: { userId },
        include: orderInclude,
        orderBy: { id: 'desc' },
        take: 20,
      }),
  }
}
