import { useEffect } from 'react'
import { authService } from '@/services'
import { useAuthStore } from '@/store/authStore'

/**
 * The stored name is only a memory of the last visit. On load, ask whether the session is
 * still valid and correct the store.
 */
export function useSessionSync() {
  useEffect(() => {
    const before = useAuthStore.getState().user
    authService.currentUser(before).then(
      (user) => {
        const store = useAuthStore.getState()
        // The visitor logged in or out while we were asking: that is newer than this answer.
        if (store.user !== before) return
        if (user) store.signIn(user)
        else if (before) store.signOut()
      },
      // Unreachable: keep what we knew; the next protected request will tell.
      () => {},
    )
  }, [])
}
