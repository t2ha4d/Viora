import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import type { Catalog } from '../src/catalog.js'
import { registerRoutes } from '../src/routes.js'
import { priceCart } from '../src/shop/pricing.js'
import { memoryShop, testPrices } from './memoryShop.js'
import { memoryAuth } from './memoryStore.js'

const catalog: Catalog = {
  brands: async () => [],
  products: async () => [],
  ingredients: async () => [],
}
const ORIGIN = 'https://shop.test'
type Method = 'get' | 'post' | 'put'

function setup() {
  const app = registerRoutes(express(), { catalog, auth: memoryAuth(), shop: memoryShop() })
  const visitor = (method: Method, path: string) =>
    request(app)[method](`/api${path}`).set('Origin', ORIGIN)
  /** Signs up and returns a caller that sends that account's cookie. */
  async function member(email: string) {
    const res = await visitor('post', '/auth/signup').send({
      name: 'Sara',
      email,
      password: 'demo-pass-1',
    })
    const cookie = String(res.headers['set-cookie']).split(';')[0]
    return (method: Method, path: string) => visitor(method, path).set('Cookie', cookie)
  }
  return { app, visitor, member }
}

const small = { productId: 'p2', ml: 50, quantity: 1 }
const large = { productId: 'p1', ml: 100, quantity: 1 }

describe('prices', () => {
  it('charges shipping below 150 and judges that before the discount', () => {
    const promo = { code: 'VIORA10', percent: 10 }
    expect(priceCart([small], testPrices, null)).toMatchObject({
      shippingCents: 9_00,
      totalCents: 74_00,
    })
    // 10% of 65 is 6.50, rounded to a whole dollar.
    expect(priceCart([small], testPrices, promo)).toMatchObject({ discountCents: 7_00 })
    expect(priceCart([large], testPrices, promo)).toMatchObject({
      discountCents: 17_00,
      shippingCents: 0,
      totalCents: 148_00,
    })
    expect(priceCart([], testPrices, promo).totalCents).toBe(0)
  })

  it('quotes from its own prices and ignores any the browser sends', async () => {
    const { visitor } = setup()
    const res = await visitor('post', '/quote').send({
      items: [{ ...large, price: 1, unitPrice: 1 }],
      promoCode: 'viora10',
      total: 1,
    })
    expect(res.status).toBe(200)
    expect(res.headers['cache-control']).toBe('no-store')
    expect(res.body).toMatchObject({
      subtotal: 165,
      discount: 17,
      shipping: 0,
      total: 148,
      promo: { code: 'VIORA10', percent: 10 },
    })
  })

  it('gives no discount for an unknown code and no price for an unknown item', async () => {
    const { visitor } = setup()
    const res = await visitor('post', '/quote').send({
      items: [small, { productId: 'gone', ml: 50, quantity: 2 }],
      promoCode: 'FREE100',
    })
    expect(res.body.promo).toBeNull()
    expect(res.body.subtotal).toBe(65)
    expect(res.body.lines[1]).toMatchObject({ unitPrice: 0, lineTotal: 0 })
  })

  it('refuses impossible quantities', async () => {
    const { visitor } = setup()
    for (const quantity of [0, -1, 1.5, 11, '2']) {
      const res = await visitor('post', '/quote').send({ items: [{ ...small, quantity }] })
      expect(res.status).toBe(400)
    }
  })
})

describe('cart', () => {
  it('needs a login and refuses other websites', async () => {
    const { visitor, member } = setup()
    expect((await visitor('get', '/cart')).status).toBe(401)
    expect((await visitor('put', '/cart').send({ items: [small] })).status).toBe(401)
    expect((await visitor('post', '/orders').send({})).status).toBe(401)
    expect((await visitor('get', '/orders')).status).toBe(401)
    const sara = await member('sara@example.com')
    const foreign = await sara('post', '/orders').set('Origin', 'https://evil.example').send({})
    expect(foreign.status).toBe(403)
  })

  it('saves the cart, and adds a visitor cart to it without passing the limit', async () => {
    const { member } = setup()
    const sara = await member('sara@example.com')
    await sara('put', '/cart').send({ items: [{ ...small, quantity: 8 }] })
    const merged = await sara('post', '/cart/merge').send({
      items: [{ ...small, quantity: 5 }, large, { productId: 'gone', ml: 1, quantity: 1 }],
    })
    expect(merged.body.items).toEqual([{ ...small, quantity: 10 }, large])
    expect((await sara('get', '/cart')).body.items).toEqual(merged.body.items)
  })
})

describe('orders', () => {
  it('builds the order from the saved cart, then empties it', async () => {
    const { member } = setup()
    const sara = await member('sara@example.com')
    await sara('put', '/cart').send({ items: [{ ...large, quantity: 2 }] })
    // Items and totals in the request mean nothing.
    const res = await sara('post', '/orders').send({
      promoCode: 'VIORA10',
      items: [small],
      total: 1,
    })
    expect(res.status).toBe(201)
    expect(res.body.order).toMatchObject({
      subtotal: 330,
      discount: 33,
      shipping: 0,
      total: 297,
      items: [{ name: 'One', ml: 100, quantity: 2, unitPrice: 165 }],
    })
    expect((await sara('get', '/cart')).body.items).toEqual([])
    expect((await sara('post', '/orders').send({})).status).toBe(409)
  })

  it('keeps the cart when the code is not valid', async () => {
    const { member } = setup()
    const sara = await member('sara@example.com')
    await sara('put', '/cart').send({ items: [small] })
    const res = await sara('post', '/orders').send({ promoCode: 'FREE100' })
    expect(res.status).toBe(400)
    expect((await sara('get', '/cart')).body.items).toEqual([small])
  })

  it('shows each account only its own orders', async () => {
    const { member } = setup()
    const sara = await member('sara@example.com')
    const omar = await member('omar@example.com')
    await sara('put', '/cart').send({ items: [small] })
    await sara('post', '/orders').send({})
    expect((await sara('get', '/orders')).body.orders).toHaveLength(1)
    expect((await omar('get', '/orders')).body.orders).toEqual([])
    expect((await omar('get', '/cart')).body.items).toEqual([])
  })
})
