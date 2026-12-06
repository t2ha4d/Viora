import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface User {
  name: string
  email: string
}

interface AuthState {
  user: User | null
  signIn: (user: User) => void
  signOut: () => void
}

/**
 * Demo-only session. There is no backend: nothing is verified, and passwords are
 * never stored or sent anywhere. Only the display name and email are kept.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      signIn: (user) => set({ user }),
      signOut: () => set({ user: null }),
    }),
    {
      name: 'viora-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
    },
  ),
)
