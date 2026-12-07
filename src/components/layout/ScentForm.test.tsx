import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, preferencesService } from '@/services'
import { ScentForm } from './ScentForm'

beforeEach(() => vi.restoreAllMocks())

async function fill() {
  await userEvent.type(screen.getByLabelText('Your name'), 'Sara')
  await userEvent.type(screen.getByLabelText('Your email'), 'sara@example.com')
  await userEvent.click(screen.getByRole('radio', { name: 'For her' }))
  await userEvent.click(screen.getByRole('radio', { name: 'Floral' }))
}

const send = () => userEvent.click(screen.getByRole('button', { name: 'Send my preferences' }))

describe('ScentForm', () => {
  it('validates every field before calling the service', async () => {
    const submit = vi.spyOn(preferencesService, 'submit')
    render(<ScentForm />)
    await send()
    for (const message of [
      'Your name must be at least 2 characters.',
      'Enter your email address.',
      'Choose who the scent is for.',
      'Choose a scent family.',
    ])
      expect(await screen.findByText(message)).toBeInTheDocument()
    expect(submit).not.toHaveBeenCalled()
  })

  it('sends the choices through the service and says it is a demo', async () => {
    const submit = vi.spyOn(preferencesService, 'submit').mockResolvedValue()
    render(<ScentForm />)
    await fill()
    await send()
    expect(await screen.findByText(/Thank you, Sara\. This is a demo/)).toBeInTheDocument()
    expect(submit).toHaveBeenCalledWith({
      name: 'Sara',
      email: 'sara@example.com',
      audience: 'women',
      family: 'Floral',
    })
  })

  it('shows a service failure to the visitor', async () => {
    vi.spyOn(preferencesService, 'submit').mockRejectedValue(new ApiError('Try again later.', 503))
    render(<ScentForm />)
    await fill()
    await send()
    expect(await screen.findByText('Try again later.')).toBeInTheDocument()
  })
})
