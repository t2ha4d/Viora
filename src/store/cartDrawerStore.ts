import { create } from 'zustand'

interface CartDrawerState {
  open: boolean
  /** True once the drawer has been asked for: only then is its code downloaded. */
  requested: boolean
  show: () => void
  hide: () => void
}

/** Whether the side cart is showing. Deliberately not persisted. */
export const useCartDrawer = create<CartDrawerState>()((set) => ({
  open: false,
  requested: false,
  show: () => set({ open: true, requested: true }),
  hide: () => set({ open: false }),
}))
