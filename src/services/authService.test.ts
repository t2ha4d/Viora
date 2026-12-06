import { describe, expect, it } from 'vitest'
import { authService } from './authService'

describe('authService (local demo)', () => {
  it('logs in with any input and derives a name from the email', async () => {
    await expect(authService.login({ email: 'sara@example.com', password: 'x' })).resolves.toEqual({
      name: 'sara',
      email: 'sara@example.com',
    })
  })

  it('signs up, trims the name and never returns the password', async () => {
    const user = await authService.signup({
      name: '  Sara  ',
      email: 'sara@example.com',
      password: 'secret123',
    })
    expect(user).toEqual({ name: 'Sara', email: 'sara@example.com' })
    expect(JSON.stringify(user)).not.toContain('secret123')
  })
})
