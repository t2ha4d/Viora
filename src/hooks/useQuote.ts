import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { shopService } from '@/services/shopService'
import type { CartItem } from '@/types'

/** The prices of this cart. The previous figures stay on screen while new ones load. */
export function useQuote(items: CartItem[], promoCode?: string) {
  return useQuery({
    queryKey: ['quote', items, promoCode ?? null],
    queryFn: () => shopService.quote(items, promoCode),
    enabled: items.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}
