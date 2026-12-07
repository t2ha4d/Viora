import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VioraBottle } from './VioraBottle'

const layers = (container: HTMLElement) => [...container.querySelectorAll('img')]

describe('VioraBottle', () => {
  it('is simply the closed bottle when there is no opening to play', () => {
    const { container } = render(<VioraBottle />)
    expect(screen.getByRole('img', { name: /viora/i })).toBeInTheDocument()
    expect(layers(container)[1]).not.toHaveClass('cap-raised', 'cap-close')
  })

  it('holds the cap raised until both pictures are in, then lets it close', () => {
    const { container } = render(<VioraBottle intro />)
    const [open, cap] = layers(container)
    fireEvent.load(open)
    expect(cap).toHaveClass('cap-raised')
    fireEvent.load(cap)
    expect(cap).toHaveClass('cap-close')
  })
})
