import { API_BASE_URL } from './config'
import { ApiError } from './errors'
import { postJson } from './http'
import { respond } from './mock'

export interface Promo {
  code: string
  /** Share of the subtotal taken off, in percent. */
  percent: number
}

/** Throws ApiError when the code cannot be used. With the API, the server decides. */
export interface PromoService {
  validate(code: string): Promise<Promo>
}

// The only demo code, used without an API.
const DEMO_PROMOS: Promo[] = [{ code: 'VIORA10', percent: 10 }]

const localPromoService: PromoService = {
  async validate(input) {
    const code = input.trim().toUpperCase()
    const promo = DEMO_PROMOS.find((p) => p.code === code)
    await respond(undefined)
    if (!code) throw new ApiError('Enter a promo code.')
    if (!promo) throw new ApiError('That code is not valid.', 404)
    return { ...promo }
  },
}

const apiPromoService: PromoService = {
  async validate(input) {
    const promoCode = input.trim()
    if (!promoCode) throw new ApiError('Enter a promo code.')
    // Pricing an empty cart tells us whether the server knows the code.
    const { promo } = await postJson<{ promo: Promo | null }>('/quote', { items: [], promoCode })
    if (!promo) throw new ApiError('That code is not valid.', 404)
    return promo
  },
}

export const promoService: PromoService = API_BASE_URL ? apiPromoService : localPromoService
