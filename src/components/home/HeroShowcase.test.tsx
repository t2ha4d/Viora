import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { HeroShowcase } from './HeroShowcase'

// jsdom has no matchMedia, which is also the reduced-motion / small-screen path.
describe('HeroShowcase without motion', () => {
  it('shows one static bottle and all three stages of the featured perfume', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <HeroShowcase />
        </MemoryRouter>
      </QueryClientProvider>,
    )
    for (const title of ['Opening', 'Heart', 'Trail'])
      expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.getAllByRole('img', { name: /Gabrielle/ })).toHaveLength(1)
    expect(screen.queryByTestId('travelling-bottle')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Discover Gabrielle Essence' })).toHaveAttribute(
      'href',
      '/product/chanel-gabrielle-edp',
    )
  })
})
