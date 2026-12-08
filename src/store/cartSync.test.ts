import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/services/errors'
import { apiShopService, shopService, type Order } from '@/services/shopService'
import type { CartItem } from '@/types'
import { useAuthStore } from './authStore'
import { useCartStore } from './cartStore'
import { connectCart, placeOrder, settleCart, watchCart } from './cartSync'

const sara = { name: 'Sara', email: 'sara@example.com' }
const one: CartItem = { productId: 'p01', ml: 50, quantity: 1 }
const two: CartItem = { productId: 'p02', ml: 50, quantity: 2 }

let saved: CartItem[]
let stop: () => void

beforeEach(() => {
  saved = [two]
  useAuthStore.setState({ user: sara })
  useCartStore.setState({ items: [], promoCode: undefined, owner: undefined })
  vi.spyOn(shopService, 'loadCart').mockImplementation(async () => saved)
  vi.spyOn(shopService, 'saveCart').mockImplementation(async (items) => (saved = items))
  vi.spyOn(shopService, 'mergeCart').mockImplementation(
    async (items) => (saved = [...saved, ...items]),
  )
  stop = watchCart()
})

afterEach(async () => {
  await settleCart()
  stop()
  vi.restoreAllMocks()
})

const cart = () => useCartStore.getState().items

describe('cart sync', () => {
  it('adds a visitor cart to the account once, then only reads it', async () => {
    useCartStore.setState({ items: [one] })
    await connectCart()
    expect(cart()).toEqual([two, one])
    await connectCart()
    expect(shopService.mergeCart).toHaveBeenCalledTimes(1)
    expect(cart()).toEqual([two, one])
  })

  it('saves later changes', async () => {
    await connectCart()
    useCartStore.getState().setQuantity('p02', 50, 5)
    await settleCart()
    expect(saved).toEqual([{ ...two, quantity: 5 }])
  })

  it('keeps what was added while the saved cart was loading', async () => {
    const connecting = connectCart()
    await Promise.resolve()
    useCartStore.getState().addItem('p01', 50)
    await connecting
    expect(cart()).toEqual([two, one])
    expect(saved).toEqual([two, one])
  })

  it('takes the cart out of the browser on logout and leaves the account cart alone', async () => {
    await connectCart()
    useAuthStore.setState({ user: null })
    await connectCart()
    expect(cart()).toEqual([])
    expect(saved).toEqual([two])
  })

  it('logs out when the session has ended', async () => {
    vi.spyOn(shopService, 'loadCart').mockRejectedValue(new ApiError('Please log in again.', 401))
    await expect(connectCart()).rejects.toThrow()
    await settleCart()
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('saves what is on screen before ordering it, and empties the cart', async () => {
    const calls: string[] = []
    vi.spyOn(shopService, 'saveCart').mockImplementation(async (items) => {
      calls.push('save')
      return items
    })
    vi.spyOn(shopService, 'placeOrder').mockImplementation(async (code) => {
      calls.push(`order ${code}`)
      return { id: 7 } as Order
    })
    await connectCart()
    expect((await placeOrder('VIORA10')).id).toBe(7)
    expect(calls).toEqual(['save', 'order VIORA10'])
    expect(cart()).toEqual([])
  })

  it('keeps the cart when the order fails', async () => {
    vi.spyOn(shopService, 'placeOrder').mockRejectedValue(new ApiError('Nope.', 500))
    await connectCart()
    await expect(placeOrder()).rejects.toThrow('Nope.')
    expect(cart()).toEqual([two])
  })

  it('sends only items to the API, never prices', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ items: [] })))
    await apiShopService.saveCart([one])
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body))).toEqual({ items: [one] })
  })
})
