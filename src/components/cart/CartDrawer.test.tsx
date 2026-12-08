import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { useCartDrawer } from '@/store/cartDrawerStore'
import { useCartStore } from '@/store/cartStore'
import { CartDrawer } from './CartDrawer'

// jsdom does not implement modal dialogs.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

beforeEach(() => {
  useCartStore.setState({ items: [] })
  useCartDrawer.setState({ open: false })
})

describe('CartDrawer', () => {
  it('opens with the cart contents and closes from its button', async () => {
    useCartStore.getState().addItem('p02', 50, 2)
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <CartDrawer />
        </MemoryRouter>
      </QueryClientProvider>,
    )
    act(() => useCartDrawer.getState().show())
    expect(await screen.findByText('Gabrielle Essence', { selector: 'p' })).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Your cart' })).toHaveAttribute('open')
    expect(await screen.findAllByText('$284')).toHaveLength(2)

    await userEvent.click(screen.getByRole('button', { name: 'Close cart' }))
    expect(useCartDrawer.getState().open).toBe(false)
  })
})
