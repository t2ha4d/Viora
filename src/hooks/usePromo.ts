import { useQuery } from '@tanstack/react-query'
import { promoService } from '@/services'
import { useCartStore } from '@/store/cartStore'

export const promoQuery = (code: string) => ({
  queryKey: ['promo', code],
  queryFn: () => promoService.validate(code),
  staleTime: Infinity,
  retry: false,
})

/** The discount in use. Only the code is remembered; the service says what it is worth. */
export function usePromo() {
  const code = useCartStore((s) => s.promoCode)
  const { data } = useQuery({ ...promoQuery(code ?? ''), enabled: Boolean(code) })
  return code ? data : undefined
}
