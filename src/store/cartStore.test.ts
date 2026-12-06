import { beforeEach, describe, expect, it } from 'vitest'
import { MAX_QUANTITY } from '@/lib/cart'
import { useCartStore } from './cartStore'

const state = () => useCartStore.getState()

beforeEach(() => useCartStore.setState({ items: [] }))

describe('cartStore', () => {
  it('adds an item and merges the same product and size', () => {
    state().addItem('p01', 50)
    state().addItem('p01', 50, 2)
    state().addItem('p01', 80)
    expect(state().items).toEqual([
      { productId: 'p01', ml: 50, quantity: 3 },
      { productId: 'p01', ml: 80, quantity: 1 },
    ])
  })

  it('never exceeds the maximum quantity', () => {
    state().addItem('p01', 50, 8)
    state().addItem('p01', 50, 8)
    expect(state().items[0].quantity).toBe(MAX_QUANTITY)
    state().setQuantity('p01', 50, 500)
    expect(state().items[0].quantity).toBe(MAX_QUANTITY)
    state().setQuantity('p01', 50, 0)
    expect(state().items[0].quantity).toBe(1)
  })

  it('removes and clears', () => {
    state().addItem('p01', 50)
    state().addItem('p02', 50)
    state().removeItem('p01', 50)
    expect(state().items.map((i) => i.productId)).toEqual(['p02'])
    state().clear()
    expect(state().items).toEqual([])
  })

  it('persists to localStorage without functions', () => {
    state().addItem('p01', 50)
    const stored = JSON.parse(localStorage.getItem('viora-cart') ?? '{}')
    expect(stored.state).toEqual({ items: [{ productId: 'p01', ml: 50, quantity: 1 }] })
  })

  it('sanitises tampered storage on rehydrate', async () => {
    localStorage.setItem(
      'viora-cart',
      JSON.stringify({
        state: {
          items: [
            { productId: 'p01', ml: 50, quantity: 999 },
            { productId: 7, ml: 50, quantity: 1 },
          ],
        },
        version: 0,
      }),
    )
    await useCartStore.persist.rehydrate()
    expect(state().items).toEqual([{ productId: 'p01', ml: 50, quantity: MAX_QUANTITY }])
  })

  it('recovers from corrupt storage', async () => {
    localStorage.setItem('viora-cart', '{not json')
    await useCartStore.persist.rehydrate()
    expect(state().items).toEqual([])
  })
})
