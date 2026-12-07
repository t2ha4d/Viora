import { ApiError } from './errors'
import { respond } from './mock'

export interface Promo {
  code: string
  /** Share of the subtotal taken off, in percent. */
  percent: number
}

/** Throws ApiError when the code cannot be used. A backend would decide this on the server. */
export interface PromoService {
  validate(code: string): Promise<Promo>
}

// The only demo code. There is no backend and no real discount.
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

export const promoService: PromoService = localPromoService
