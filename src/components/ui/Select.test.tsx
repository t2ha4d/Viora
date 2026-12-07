import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { useCatalogFilters } from '@/hooks/useCatalogFilters'
import { SORT_OPTIONS } from '@/lib/catalog'
import { Select } from './Select'

function SortHarness() {
  const { filters, update } = useCatalogFilters()
  const { search } = useLocation()
  return (
    <>
      <Select
        label="Sort by"
        value={filters.sort}
        options={SORT_OPTIONS}
        onChange={(sort) => update({ sort })}
      />
      <output>{search}</output>
    </>
  )
}

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <SortHarness />
    </MemoryRouter>,
  )

describe('Select', () => {
  it('shows the sort order held in the URL and marks it in the list', async () => {
    const user = userEvent.setup()
    renderAt('/collection?sort=rating')
    const button = screen.getByRole('button', { name: /Sort by/ })
    expect(button).toHaveTextContent('Top rated')

    await user.click(button)
    expect(screen.getByRole('option', { name: 'Top rated' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('can be driven by keyboard and writes the choice to the URL', async () => {
    const user = userEvent.setup()
    renderAt('/collection')
    const button = screen.getByRole('button', { name: /Sort by/ })

    await user.tab()
    expect(button).toHaveFocus()
    await user.keyboard('{Enter}')
    await screen.findByRole('listbox')
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')

    expect(screen.getByRole('status')).toHaveTextContent(`?sort=${SORT_OPTIONS[2].value}`)
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    expect(button).toHaveFocus()
  })

  it('closes with Escape without changing anything', async () => {
    const user = userEvent.setup()
    renderAt('/collection')

    await user.click(screen.getByRole('button', { name: /Sort by/ }))
    await user.keyboard('{ArrowDown}{Escape}')

    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})
