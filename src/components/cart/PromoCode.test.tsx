import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { usePromo } from '@/hooks/usePromo'
import { useCartStore } from '@/store/cartStore'
import { PromoCode } from './PromoCode'

function Summary() {
  return <PromoCode applied={usePromo()} />
}

beforeEach(() => useCartStore.setState({ items: [], promoCode: undefined }))

describe('PromoCode', () => {
  it('explains a wrong code, applies the right one and lets it be removed', async () => {
    const user = userEvent.setup()
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Summary />
      </QueryClientProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Have a promo code?' }))
    await user.type(screen.getByRole('textbox', { name: 'Promo code' }), 'nope{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('That code is not valid.')

    await user.clear(screen.getByRole('textbox'))
    await user.type(screen.getByRole('textbox'), 'viora10{Enter}')
    expect(await screen.findByText('VIORA10')).toBeInTheDocument()
    expect(useCartStore.getState().promoCode).toBe('VIORA10')

    await user.click(screen.getByRole('button', { name: /remove\s*promo code/i }))
    expect(useCartStore.getState().promoCode).toBeUndefined()
  })
})
