import express from 'express'
import request from 'supertest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Catalog } from '../src/catalog.js'
import { registerRoutes } from '../src/routes.js'
import { memoryShop } from './memoryShop.js'
import { memoryAuth } from './memoryStore.js'

const catalog: Catalog = {
  brands: async () => [],
  products: async () => [],
  ingredients: async () => [],
}

const ORIGIN = 'https://shop.test'
const sara = { name: 'Sara', email: 'Sara@Example.com', password: 'demo-pass-1' }
const credentials = { email: 'sara@example.com', password: sara.password }

function setup() {
  const auth = memoryAuth()
  const app = registerRoutes(express(), { catalog, auth, shop: memoryShop() })
  // Keeps the session cookie like a browser would. (The test client's own jar will not return
  // a Secure cookie over plain http.)
  let token = ''
  const call = (method: 'get' | 'post' | 'delete', path: string) => {
    const req = request(app)[method](`/api/auth${path}`).set('Origin', ORIGIN)
    if (token) req.set('Cookie', `viora_session=${token}`)
    return req.on('response', (res) => {
      if (res.headers['set-cookie']) token = sessionCookie(res as request.Response)
    })
  }
  return { app, auth, call }
}

const sessionCookie = (res: request.Response) =>
  String(res.headers['set-cookie']).match(/viora_session=([^;]*)/)?.[1] ?? ''
const withCookie = (app: express.Express, token: string) =>
  request(app).get('/api/auth/me').set('Cookie', `viora_session=${token}`)

afterEach(() => vi.useRealTimers())

describe('sign up and log in', () => {
  it('creates an account with a protected cookie and never returns the password', async () => {
    const { app, auth, call } = setup()
    const res = await call('post', '/signup').send(sara)
    expect(res.status).toBe(201)
    expect(res.body).toEqual({ user: { name: 'Sara', email: 'sara@example.com' } })
    expect(res.headers['cache-control']).toBe('no-store')
    const header = String(res.headers['set-cookie'])
    expect(header).toContain('HttpOnly')
    expect(header).toContain('Secure')
    expect(header).toContain('SameSite=Lax')
    // Not "remember me": the cookie ends with the browser session.
    expect(header).not.toContain('Expires=')

    const stored = await auth.store.findUserByEmail('sara@example.com')
    expect(stored?.passwordHash).toMatch(/^\$argon2id\$/)
    // The database holds a hash of the cookie, not the cookie.
    expect(auth.sessions.has(sessionCookie(res))).toBe(false)
    expect((await withCookie(app, sessionCookie(res))).body.user.name).toBe('Sara')
  })

  it('refuses a second account for the same email', async () => {
    const { call } = setup()
    await call('post', '/signup').send(sara)
    const res = await call('post', '/signup').send({ ...sara, email: 'sara@example.com' })
    expect(res.status).toBe(409)
  })

  it('validates the input on the server too', async () => {
    const { call } = setup()
    const res = await call('post', '/signup').send({ ...sara, password: 'short' })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Use at least 8 characters.')
    expect((await call('post', '/login').send({})).status).toBe(400)
  })

  it('answers the same way for a wrong password and an unknown email', async () => {
    const { call } = setup()
    await call('post', '/signup').send(sara)
    const wrong = await call('post', '/login').send({ ...credentials, password: 'nope' })
    const unknown = await call('post', '/login').send({ ...credentials, email: 'who@x.co' })
    expect([wrong.status, unknown.status]).toEqual([401, 401])
    expect(wrong.body).toEqual(unknown.body)
  })

  it('keeps the cookie for 30 days when asked to remember', async () => {
    const { call } = setup()
    await call('post', '/signup').send(sara)
    const res = await call('post', '/login').send({ ...credentials, remember: true })
    expect(res.status).toBe(200)
    expect(String(res.headers['set-cookie'])).toContain('Max-Age=2592000')
  })

  it('ends the session on the server when logging out', async () => {
    const { app, call } = setup()
    const token = sessionCookie(await call('post', '/signup').send(sara))
    expect((await call('post', '/logout')).status).toBe(204)
    // A copy of the old cookie is worthless.
    expect((await withCookie(app, token)).body).toEqual({ user: null })
  })

  it('does not accept an expired session', async () => {
    const { app, call } = setup()
    const token = sessionCookie(await call('post', '/signup').send(sara))
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(Date.now() + 25 * 60 * 60 * 1000)
    expect((await withCookie(app, token)).body).toEqual({ user: null })
  })
})

describe('protection', () => {
  it('blocks after five wrong passwords, then lets the owner in after 15 minutes', async () => {
    const { call } = setup()
    await call('post', '/signup').send(sara)
    const bad = { ...credentials, password: 'nope' }
    for (let i = 0; i < 5; i++) expect((await call('post', '/login').send(bad)).status).toBe(401)
    const blocked = await call('post', '/login').send(credentials)
    expect(blocked.status).toBe(429)
    expect(blocked.headers['retry-after']).toBe('900')
    // Another visitor is not locked out by someone else's guesses.
    const other = await call('post', '/login').set('x-test-ip', '10.0.0.2').send(credentials)
    expect(other.status).toBe(200)

    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(Date.now() + 16 * 60 * 1000)
    expect((await call('post', '/login').send(credentials)).status).toBe(200)
  })

  it('refuses changes from other sites, and from no site', async () => {
    const { app } = setup()
    const from = (origin?: string) => {
      const req = request(app).post('/api/auth/signup')
      return (origin ? req.set('Origin', origin) : req).send(sara)
    }
    expect((await from('https://evil.example')).status).toBe(403)
    expect((await from('https://shop.test.evil.example')).status).toBe(403)
    expect((await from('https://viora-a.evil.com-team.vercel.app')).status).toBe(403)
    expect((await from()).status).toBe(403)
    expect((await from('https://viora-git-x-team.vercel.app')).status).toBe(201)
  })

  it('answers 400, not 500, to a broken body', async () => {
    const { call } = setup()
    const res = await call('post', '/login').set('Content-Type', 'application/json').send('{oops')
    expect(res.status).toBe(400)
  })
})

describe('delete my account', () => {
  it('needs a session and the password', async () => {
    const { call } = setup()
    expect((await call('delete', '/me').send({ password: 'x' })).status).toBe(401)
    await call('post', '/signup').send(sara)
    expect((await call('delete', '/me').send({ password: 'wrong' })).status).toBe(403)
  })

  it('removes the user and every session', async () => {
    const { app, auth, call } = setup()
    const first = sessionCookie(await call('post', '/signup').send(sara))
    const res = await request(app).post('/api/auth/login').set('Origin', ORIGIN).send(credentials)
    const second = sessionCookie(res)
    expect((await call('delete', '/me').send({ password: sara.password })).status).toBe(204)
    expect(await auth.store.findUserByEmail('sara@example.com')).toBeNull()
    expect(auth.sessions.size).toBe(0)
    for (const token of [first, second])
      expect((await withCookie(app, token)).body).toEqual({ user: null })
  })
})
