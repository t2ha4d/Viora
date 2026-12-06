import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { QuantityStepper } from './QuantityStepper'

describe('QuantityStepper', () => {
  it('is labelled by product and reports changes', async () => {
    const onChange = vi.fn()
    render(<QuantityStepper value={2} onChange={onChange} label="Sauvage" />)
    expect(screen.getByRole('group', { name: 'Quantity of Sauvage' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }))
    expect(onChange).toHaveBeenLastCalledWith(3)
    await userEvent.click(screen.getByRole('button', { name: 'Decrease quantity' }))
    expect(onChange).toHaveBeenLastCalledWith(1)
  })

  it('disables the buttons at the limits', () => {
    const { rerender } = render(<QuantityStepper value={1} onChange={() => {}} label="X" />)
    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled()
    rerender(<QuantityStepper value={10} onChange={() => {}} label="X" />)
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toBeDisabled()
  })
})
