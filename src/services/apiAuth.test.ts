import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiAuthService } from './authService'

function stub(status: number, body?: unknown) {
  const fetch = vi.fn<typeof globalThis.fetch>(
    async () => new Response(body === undefined ? null : JSON.stringify(body), { status }),
  )
  vi.stubGlobal('fetch', fetch)
  return fetch
}

afterEach(() => vi.unstubAllGlobals())

describe('authService (API)', () => {
  it('sends only what the server needs', async () => {
    const fetch = stub(201, { user: { name: 'Sara', email: 'sara@example.com' } })
    // The form also has confirmPassword and demoAck; they must not leave the browser.
    const form = {
      name: 'Sara',
      email: 'sara@example.com',
      password: 'demo-pass-1',
      confirmPassword: 'demo-pass-1',
      demoAck: true,
    }
    await expect(apiAuthService.signup(form)).resolves.toMatchObject({ name: 'Sara' })
    const [url, init] = fetch.mock.calls[0]
    expect(url).toContain('/auth/signup')
    expect(Object.keys(JSON.parse(String(init?.body)))).toEqual(['name', 'email', 'password'])
  })

  it('shows the message of a refused request, but not of a server fault', async () => {
    stub(401, { message: 'Wrong email or password.' })
    await expect(apiAuthService.login({ email: 'a@b.co', password: 'x' })).rejects.toThrow(
      'Wrong email or password.',
    )
    stub(500, { message: 'internal detail' })
    await expect(apiAuthService.login({ email: 'a@b.co', password: 'x' })).rejects.toThrow(
      'We could not reach the store.',
    )
  })

  it('accepts an empty answer to logout', async () => {
    stub(204)
    await expect(apiAuthService.logout()).resolves.toBeUndefined()
  })
})
