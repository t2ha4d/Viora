import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, authService } from '@/services'
import { useAuthStore } from '@/store/authStore'
import LoginPage from './LoginPage'

function setup() {
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  useAuthStore.setState({ user: null })
  vi.restoreAllMocks()
})

describe('LoginPage', () => {
  it('shows field errors and does not call the service for invalid input', async () => {
    const login = vi.spyOn(authService, 'login')
    setup()
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByText('Enter your email address.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('shows the service error in a form-level alert', async () => {
    vi.spyOn(authService, 'login').mockRejectedValue(new ApiError('Wrong email or password.', 401))
    setup()
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co')
    await userEvent.type(screen.getByLabelText('Password'), 'x')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.')
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('falls back to a generic message for unexpected errors', async () => {
    vi.spyOn(authService, 'login').mockRejectedValue(new Error('boom'))
    setup()
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co')
    await userEvent.type(screen.getByLabelText('Password'), 'x')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
  })
})
