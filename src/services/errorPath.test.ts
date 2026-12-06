import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './errors'

afterEach(() => {
  vi.doUnmock('./mock')
  vi.resetModules()
})

describe('failing transport', () => {
  it('productService propagates a rejected response', async () => {
    vi.resetModules()
    vi.doMock('./mock', () => ({ respond: () => Promise.reject(new ApiError('Server down', 503)) }))
    const { productService } = await import('./productService')
    await expect(productService.getProducts()).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Server down',
      status: 503,
    })
  })

  it('authService propagates a rejected response', async () => {
    vi.resetModules()
    vi.doMock('./mock', () => ({
      respond: () => Promise.reject(new ApiError('Email already registered', 409)),
    }))
    const { authService } = await import('./authService')
    await expect(
      authService.signup({ name: 'Sara', email: 'a@b.co', password: 'secret123' }),
    ).rejects.toThrow('Email already registered')
  })
})

describe('ApiError', () => {
  it('defaults to status 400 and is an Error', () => {
    const e = new ApiError('bad')
    expect(e).toBeInstanceOf(Error)
    expect(e.status).toBe(400)
  })
})
