import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { makeProduct } from '@/test/fixtures'
import { QuizSteps } from './QuizSteps'

const products = ['one', 'two', 'three', 'four'].map((id) =>
  makeProduct({ id, slug: id, name: id, family: 'Floral', gender: 'women' }),
)

describe('QuizSteps', () => {
  it('can be answered from the keyboard and ends with three suggestions', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <QuizSteps products={products} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()

    await user.tab()
    await user.keyboard(' {Enter}')
    expect(screen.getByText('Question 2 of 3')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Soft and romantic/ })).toHaveFocus()

    await user.keyboard(' {Enter}')
    expect(screen.getByText('Question 3 of 3')).toBeInTheDocument()
    await user.keyboard(' {Enter}')

    expect(screen.getByRole('heading', { name: 'Your three scents' })).toHaveFocus()
    expect(screen.getAllByRole('link')).toHaveLength(3)
  })

  it('keeps earlier answers when going back', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <QuizSteps products={products} />
      </MemoryRouter>,
    )
    await user.click(screen.getByRole('radio', { name: 'For him' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByRole('radio', { name: 'For him' })).toBeChecked()
  })
})
