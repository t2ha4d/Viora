// Keeps the browser's cart and the account's cart the same.
//
// `owner` on the cart says whose it is. No owner means a visitor's cart: on login it is added to
// the account's cart, once. A cart with an owner mirrors the server, and leaves the browser on
// logout.
import { create } from 'zustand'
import { ApiError } from '@/services/errors'
import { shopService, type Order } from '@/services/shopService'
import type { CartItem } from '@/types'
import { useAuthStore } from './authStore'
import { isQuiet, quietly, useCartStore } from './cartStore'

/** Whether the last attempt to reach the saved cart failed. */
export const useCartSyncStore = create(() => ({ failed: false }))

// One request at a time, in order, so an older cart can never overwrite a newer one.
let queue: Promise<unknown> = Promise.resolve()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task)
  queue = run.then(
    () => useCartSyncStore.setState({ failed: false }),
    (error) => {
      // The session ended: show the visitor as logged out.
      if (error instanceof ApiError && error.status === 401) useAuthStore.getState().signOut()
      else useCartSyncStore.setState({ failed: true })
    },
  )
  return run
}

const email = () => useAuthStore.getState().user?.email
const keyOf = (item: CartItem) => `${item.productId}:${item.ml}`

/** Applies what the visitor changed while we were waiting (`before` to `now`) on top of `base`. */
function replay(before: CartItem[], now: CartItem[], base: CartItem[]): CartItem[] {
  if (before === now) return base
  const result = new Map(base.map((i) => [keyOf(i), i]))
  const old = new Map(before.map((i) => [keyOf(i), i.quantity]))
  for (const item of now) {
    if (old.get(keyOf(item)) !== item.quantity) result.set(keyOf(item), item)
    old.delete(keyOf(item))
  }
  for (const removed of old.keys()) result.delete(removed)
  return [...result.values()]
}

/** Call when the visitor logs in or out, and on page load. */
export const connectCart = () =>
  enqueue(async () => {
    const user = email()
    const { owner, items } = useCartStore.getState()
    if (!user) {
      if (owner)
        quietly(() => useCartStore.setState({ items: [], promoCode: undefined, owner: undefined }))
      return
    }
    const saved =
      owner || items.length === 0
        ? await shopService.loadCart()
        : await shopService.mergeCart(items)
    if (email() !== user) return
    const result = replay(items, useCartStore.getState().items, saved)
    quietly(() => useCartStore.setState({ items: result, owner: user }))
    if (result !== saved) await shopService.saveCart(result)
  })

const saveCart = () =>
  enqueue(async () => {
    const { owner, items } = useCartStore.getState()
    if (owner && owner === email()) await shopService.saveCart(items)
  })

const ignore = () => {}

export const retryCart = () =>
  (useCartStore.getState().owner === email() ? saveCart() : connectCart()).catch(ignore)

/** Saves every change the visitor makes. Returns how to stop. */
export const watchCart = () =>
  useCartStore.subscribe((state, previous) => {
    if (isQuiet() || state.items === previous.items) return
    if (state.owner && state.owner === email()) void saveCart().catch(ignore)
  })

/** Resolves once pending changes have been sent, or have failed. */
export const settleCart = () => queue

/** Orders exactly what is on screen: saves the cart first, then asks for the order. */
export const placeOrder = (promoCode?: string): Promise<Order> =>
  enqueue(async () => {
    const { owner, items } = useCartStore.getState()
    if (!owner || owner !== email()) throw new ApiError('Your cart is not ready yet.', 409)
    await shopService.saveCart(items)
    const order = await shopService.placeOrder(promoCode)
    // Anything added while the order was on its way stays in the cart.
    const left = replay(items, useCartStore.getState().items, [])
    quietly(() => useCartStore.setState({ items: left, promoCode: undefined }))
    if (left.length > 0) await shopService.saveCart(left)
    return order
  })
