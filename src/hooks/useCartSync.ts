import { useEffect } from 'react'
import { shopService } from '@/services/shopService'
import { useAuthStore } from '@/store/authStore'
import { connectCart, watchCart } from '@/store/cartSync'

export function useCartSync() {
  const email = useAuthStore((s) => s.user?.email)
  useEffect(() => (shopService.online ? watchCart() : undefined), [])
  useEffect(() => {
    // A failure is recorded by the sync itself and shown on the cart page.
    if (shopService.online) void connectCart().catch(() => {})
  }, [email])
}
