import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { HeroShowcase } from './HeroShowcase'

// jsdom has no matchMedia, which is also the reduced-motion / small-screen path.
describe('HeroShowcase without motion', () => {
  it('shows every scent family with a link to its filtered collection', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <HeroShowcase />
        </MemoryRouter>
      </QueryClientProvider>,
    )
    for (const family of ['Floral', 'Woody', 'Oriental']) {
      expect(await screen.findByRole('heading', { name: family })).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: new RegExp(`Shop ${family} scents`, 'i') }),
      ).toHaveAttribute('href', `/collection?family=${family.toLowerCase()}`)
    }
    // The house bottle in the hero, then one perfume per family.
    expect(screen.getAllByRole('img', { name: /bottle/i })).toHaveLength(4)
    expect(screen.queryByTestId('travelling-bottle')).not.toBeInTheDocument()
  })
})
