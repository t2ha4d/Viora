import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ProductZoom } from './ProductZoom'

describe('ProductZoom', () => {
  it('can be opened, moved and closed with the keyboard', async () => {
    const user = userEvent.setup()
    render(
      <ProductZoom>
        <img src="bottle.webp" alt="A bottle" />
      </ProductZoom>,
    )
    const button = screen.getByRole('button', { name: 'Zoom image' })
    const layer = screen.getByTestId('zoom-layer')
    expect(screen.getByRole('img', { name: 'A bottle' })).toBeInTheDocument()

    await user.tab()
    await user.keyboard('{Enter}')
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(layer.style.transform).toBe('scale(1.6)')

    await user.keyboard('{ArrowRight}')
    expect(layer.style.transformOrigin).toBe('65% 50%')

    await user.keyboard('{Escape}')
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(layer.style.transform).toBe('')
  })
})
