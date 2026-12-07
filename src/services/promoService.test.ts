import { describe, expect, it } from 'vitest'
import { ApiError } from './errors'
import { promoService } from './promoService'

describe('promoService', () => {
  it('accepts the demo code, ignoring case and spaces', async () => {
    await expect(promoService.validate('  viora10 ')).resolves.toEqual({
      code: 'VIORA10',
      percent: 10,
    })
  })

  it('rejects unknown and empty codes with a message for the visitor', async () => {
    await expect(promoService.validate('VIORA50')).rejects.toThrow('That code is not valid.')
    await expect(promoService.validate('   ')).rejects.toBeInstanceOf(ApiError)
  })
})
