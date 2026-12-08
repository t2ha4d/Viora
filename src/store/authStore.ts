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
 * Who the interface shows as logged in: only the name and email, never a password or a token.
 * With the API, the session itself is an HttpOnly cookie and the server decides.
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
