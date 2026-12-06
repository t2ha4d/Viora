import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { clampQuantity, sanitizeItems } from '@/lib/cart'
import type { CartItem } from '@/types'

interface CartState {
  items: CartItem[]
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
      clear: () => set({ items: [] }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      // Stored data is untrusted: it may be stale (product removed) or hand-edited.
      merge: (persisted, current) => ({
        ...current,
        items: sanitizeItems((persisted as { items?: unknown } | undefined)?.items),
      }),
    },
  ),
)

export const useCartCount = () =>
  useCartStore((state) => state.items.reduce((sum, i) => sum + i.quantity, 0))

// Keep several open tabs in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) void useCartStore.persist.rehydrate()
  })
}
