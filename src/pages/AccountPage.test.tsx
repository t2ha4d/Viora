import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, authService } from '@/services'
import { useAuthStore } from '@/store/authStore'
import AccountPage from './AccountPage'

const setup = () =>
  render(
    <MemoryRouter initialEntries={['/account']}>
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/account" element={<AccountPage />} />
      </Routes>
    </MemoryRouter>,
  )

const submit = async () => {
  await userEvent.type(screen.getByLabelText('Password'), 'demo-pass-1')
  await userEvent.click(screen.getByRole('button', { name: 'Delete my account' }))
}

beforeEach(() => {
  useAuthStore.setState({ user: { name: 'Sara', email: 'sara@example.com' } })
  vi.restoreAllMocks()
})

describe('AccountPage', () => {
  it('sends visitors who are not logged in to the login page', () => {
    useAuthStore.setState({ user: null })
    setup()
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('deletes the account, logs out and goes home', async () => {
    const remove = vi.spyOn(authService, 'deleteAccount').mockResolvedValue()
    setup()
    await submit()
    expect(await screen.findByText('Home page')).toBeInTheDocument()
    expect(remove).toHaveBeenCalledWith('demo-pass-1')
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('stays logged in when the password is wrong', async () => {
    vi.spyOn(authService, 'deleteAccount').mockRejectedValue(new ApiError('Wrong password.', 403))
    setup()
    await submit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong password.')
    expect(useAuthStore.getState().user).not.toBeNull()
  })
})
