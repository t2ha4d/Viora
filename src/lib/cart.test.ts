import { describe, expect, it } from 'vitest'
import { makeProduct } from '@/test/fixtures'
import {
  buildLines,
  clampQuantity,
  FLAT_SHIPPING,
  FREE_SHIPPING_THRESHOLD,
  MAX_QUANTITY,
  sanitizeItems,
  summarize,
} from './cart'

const product = makeProduct()

describe('buildLines', () => {
  it('prices lines from the catalogue', () => {
    const [line] = buildLines([{ productId: 'x1', ml: 100, quantity: 2 }], [product])
    expect(line.lineTotal).toBe(320)
    expect(line.product).toBe(product)
  })

  it('gives unavailable products and sizes a zero total', () => {
    const lines = buildLines(
      [
        { productId: 'gone', ml: 50, quantity: 1 },
        { productId: 'x1', ml: 999, quantity: 1 },
      ],
      [product],
    )
    expect(lines.map((l) => l.lineTotal)).toEqual([0, 0])
    expect(lines[0].product).toBeUndefined()
    expect(lines[1].size).toBeUndefined()
  })
})

describe('summarize', () => {
  const line = (lineTotal: number) => ({ item: { productId: 'x', ml: 1, quantity: 1 }, lineTotal })

  it('charges no shipping for an empty cart', () => {
    expect(summarize([])).toEqual({ subtotal: 0, discount: 0, shipping: 0, total: 0 })
  })

  it('adds flat shipping under the threshold', () => {
    const s = summarize([line(FREE_SHIPPING_THRESHOLD - 1)])
    expect(s.shipping).toBe(FLAT_SHIPPING)
    expect(s.total).toBe(FREE_SHIPPING_THRESHOLD - 1 + FLAT_SHIPPING)
  })

  it('ships free at the threshold', () => {
    expect(summarize([line(FREE_SHIPPING_THRESHOLD)]).shipping).toBe(0)
  })
})

describe('clampQuantity', () => {
  it('keeps values within 1..MAX and floors decimals', () => {
    expect(clampQuantity(0)).toBe(1)
    expect(clampQuantity(-4)).toBe(1)
    expect(clampQuantity(99)).toBe(MAX_QUANTITY)
    expect(clampQuantity(2.9)).toBe(2)
  })
})

describe('sanitizeItems', () => {
  it('returns an empty list for non-arrays', () => {
    for (const bad of [null, undefined, 'x', 5, {}]) expect(sanitizeItems(bad)).toEqual([])
  })

  it('drops malformed entries, clamps quantities and removes duplicates', () => {
    const result = sanitizeItems([
      { productId: 'a', ml: 50, quantity: 3 },
      { productId: 'a', ml: 50, quantity: 7 },
      { productId: 'b', ml: 50, quantity: 500 },
      { productId: '', ml: 50, quantity: 1 },
      { productId: 'c', ml: -1, quantity: 1 },
      { productId: 'd', ml: 50, quantity: Infinity },
      { productId: 'e', ml: '50', quantity: 1 },
      null,
      42,
    ])
    expect(result).toEqual([
      { productId: 'a', ml: 50, quantity: 3 },
      { productId: 'b', ml: 50, quantity: MAX_QUANTITY },
    ])
  })
})

describe('summarize with a discount', () => {
  const line = (lineTotal: number) => [
    { item: { productId: 'x1', ml: 50, quantity: 1 }, lineTotal },
  ]

  it('takes the percentage off in whole dollars', () => {
    expect(summarize(line(205), 10)).toEqual({
      subtotal: 205,
      discount: 21,
      shipping: 0,
      total: 184,
    })
  })

  it('keeps free shipping earned before the discount', () => {
    expect(summarize(line(FREE_SHIPPING_THRESHOLD), 10).shipping).toBe(0)
    expect(summarize(line(100), 10).total).toBe(100 - 10 + FLAT_SHIPPING)
  })
})
