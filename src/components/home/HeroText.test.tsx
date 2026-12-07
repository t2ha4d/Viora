import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TYPING } from '@/lib/motion'
import { HeroText } from './HeroText'

const title = 'Your first choice for perfumes'

describe('HeroText', () => {
  it('has the whole headline for screen readers while it is typing', () => {
    render(<HeroText typing />)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })

  it('turns back into ordinary text once the last word has appeared', () => {
    const { container } = render(<HeroText typing />)
    const units = container.querySelectorAll('.typed')
    // jsdom has no AnimationEvent, so React listens for the prefixed name there.
    const last = units[units.length - 1]
    fireEvent.animationEnd(last)
    fireEvent(last, new Event('webkitAnimationEnd', { bubbles: true }))
    expect(container.querySelector('.typed')).toBeNull()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(title)
  })

  it('finishes in about two and a half seconds', () => {
    const { start, step } = TYPING.lead
    const end = start + 17 * step
    expect(end).toBeGreaterThan(2)
    expect(end).toBeLessThan(2.8)
  })
})
