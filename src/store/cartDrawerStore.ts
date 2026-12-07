import { create } from 'zustand'

interface CartDrawerState {
  open: boolean
  show: () => void
  hide: () => void
}

/** Whether the side cart is showing. Deliberately not persisted. */
export const useCartDrawer = create<CartDrawerState>()((set) => ({
  open: false,
  show: () => set({ open: true }),
  hide: () => set({ open: false }),
}))
