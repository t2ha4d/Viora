import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { clampQuantity, sanitizeItems } from '@/lib/cart'
import type { CartItem } from '@/types'

interface CartState {
  items: CartItem[]
  /** The promo code in use. Its value is never stored: the promo service decides that. */
  promoCode?: string
  /** The account whose cart this mirrors; none for a visitor. See cartSync. */
  owner?: string
  setPromoCode: (code: string | undefined) => void
  addItem: (productId: string, ml: number, quantity?: number) => void
  setQuantity: (productId: string, ml: number, quantity: number) => void
  removeItem: (productId: string, ml: number) => void
  clear: () => void
}

const STORAGE_KEY = 'viora-cart'

const same = (productId: string, ml: number) => (i: CartItem) =>
  i.productId === productId && i.ml === ml

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      promoCode: undefined,
      setPromoCode: (promoCode) => set({ promoCode }),
      addItem: (productId, ml, quantity = 1) =>
        set((state) => {
          const existing = state.items.find(same(productId, ml))
          if (!existing)
            return { items: [...state.items, { productId, ml, quantity: clampQuantity(quantity) }] }
          return {
            items: state.items.map((i) =>
              same(productId, ml)(i) ? { ...i, quantity: clampQuantity(i.quantity + quantity) } : i,
            ),
          }
        }),
      setQuantity: (productId, ml, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            same(productId, ml)(i) ? { ...i, quantity: clampQuantity(quantity) } : i,
          ),
        })),
      removeItem: (productId, ml) =>
        set((state) => ({ items: state.items.filter((i) => !same(productId, ml)(i)) })),
      clear: () => set({ items: [], promoCode: undefined }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        promoCode: state.promoCode,
        owner: state.owner,
      }),
      // Stored data is untrusted: it may be stale (product removed) or hand-edited.
      merge: (persisted, current) => {
        const stored = persisted as
          { items?: unknown; promoCode?: unknown; owner?: unknown } | undefined
        const code = stored?.promoCode
        return {
          ...current,
          items: sanitizeItems(stored?.items),
          promoCode: typeof code === 'string' && code.length <= 30 ? code : undefined,
          owner: typeof stored?.owner === 'string' ? stored.owner : undefined,
        }
      },
    },
  ),
)

export const useCartCount = () =>
  useCartStore((state) => state.items.reduce((sum, i) => sum + i.quantity, 0))

let quiet = false

/** Changes the cart without the change being saved to the account again. */
export function quietly(change: () => void) {
  quiet = true
  try {
    change()
  } finally {
    quiet = false
  }
}

export const isQuiet = () => quiet

// Keep several open tabs in sync. The tab that made the change is the one that saves it.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) quietly(() => void useCartStore.persist.rehydrate())
  })
}
