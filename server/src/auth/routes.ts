import cookieParser from 'cookie-parser'
import { json, Router, type Request, type RequestHandler, type Response } from 'express'
import { z } from 'zod'
import { hashPassword, newSessionToken, sha256, verifyPassword } from './crypto.js'
import type { AuthStore, UserRecord } from './store.js'

export interface AuthOptions {
  store: AuthStore
  /** Sites allowed to send changes. `*` stands for part of a host name. */
  origins: string[]
  secureCookies: boolean
  clientIp: (req: Request) => string
}

export const SESSION_COOKIE = 'viora_session'

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE
export const LIMITS = {
  /** Wrong passwords for one email from one address. */
  login: { max: 5, windowMs: 15 * MINUTE },
  /** Wrong passwords from one address, over all emails. */
  address: { max: 50, windowMs: 15 * MINUTE },
  signup: { max: 10, windowMs: 60 * MINUTE },
}

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address.').max(254))
// The upper bound keeps hashing cheap whatever is sent.
const password = z.string().min(1, 'Enter your password.').max(128, 'That password is too long.')

const signupBody = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Your name must be at least 2 characters.')
    .max(60, 'Your name must be 60 characters or fewer.'),
  email,
  password: password
    .min(8, 'Use at least 8 characters.')
    .regex(/[A-Za-z]/, 'Include at least one letter.')
    .regex(/\d/, 'Include at least one number.'),
})
const loginBody = z.object({ email, password, remember: z.boolean().default(false) })
const deleteBody = z.object({ password })

/** Parses the body, or answers 400 and returns undefined. */
function parse<T>(schema: z.ZodType<T>, req: Request, res: Response): T | undefined {
  const result = schema.safeParse(req.body ?? {})
  if (result.success) return result.data
  res.status(400).json({ message: result.error.issues[0].message })
}

const publicUser = ({ name, email }: UserRecord) => ({ name, email })

/**
 * Refuses changes sent by another website (CSRF). Browsers set Origin themselves, and a page
 * cannot forge it.
 */
function sameSiteOnly(origins: string[]): RequestHandler {
  const patterns = origins.map(
    (origin) =>
      new RegExp(`^${origin.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[a-z0-9-]+')}$`),
  )
  return (req, res, next) => {
    const origin = req.get('origin')
    if (req.method === 'GET' || req.method === 'HEAD') return next()
    if (origin && patterns.some((p) => p.test(origin))) return next()
    res.status(403).json({ message: 'This request is not allowed.' })
  }
}

export function authRoutes({ store, origins, secureCookies, clientIp }: AuthOptions) {
  const router = Router()
  const cookie = {
    httpOnly: true,
    secure: secureCookies,
    sameSite: 'lax',
    path: '/api',
  } as const

  router.use((_req, res, next) => {
    // Personal answers must never be kept by a CDN or a shared cache.
    res.set('Cache-Control', 'no-store')
    next()
  })
  router.use(sameSiteOnly(origins), json({ limit: '10kb' }), cookieParser())

  const tokenOf = (req: Request): string | undefined => {
    const value: unknown = req.cookies?.[SESSION_COOKIE]
    return typeof value === 'string' && value ? value : undefined
  }

  const sessionUser = async (req: Request) => {
    const token = tokenOf(req)
    return token ? store.findSessionUser(sha256(token)) : null
  }

  async function startSession(req: Request, res: Response, userId: string, remember: boolean) {
    const previous = tokenOf(req)
    if (previous) await store.deleteSession(sha256(previous))
    const token = newSessionToken()
    const lifetime = remember ? 30 * DAY : DAY
    await store.createSession(userId, sha256(token), new Date(Date.now() + lifetime))
    // Without maxAge the browser drops the cookie when it closes.
    res.cookie(SESSION_COOKIE, token, remember ? { ...cookie, maxAge: lifetime } : cookie)
  }

  /** Counts this attempt. Over the limit it answers 429 and returns undefined. */
  async function attempt(res: Response, key: string, limit: { max: number; windowMs: number }) {
    const { id, count } = await store.addAttempt(key, new Date(Date.now() - limit.windowMs))
    if (count <= limit.max) return id
    // A refused try is not counted, so waiting out the window is enough.
    await store.removeAttempt(id)
    res.set('Retry-After', String(limit.windowMs / 1000))
    res.status(429).json({ message: 'Too many attempts. Please try again later.' })
  }

  router.post('/signup', async (req, res) => {
    const body = parse(signupBody, req, res)
    if (!body) return
    if ((await attempt(res, sha256(`signup:${clientIp(req)}`), LIMITS.signup)) === undefined) return
    const user = await store.createUser({
      name: body.name,
      email: body.email,
      passwordHash: await hashPassword(body.password),
    })
    if (!user) return void res.status(409).json({ message: 'That email already has an account.' })
    await startSession(req, res, user.id, false)
    res.status(201).json({ user: publicUser(user) })
  })

  router.post('/login', async (req, res) => {
    const body = parse(loginBody, req, res)
    if (!body) return
    await store.pruneAttempts(new Date(Date.now() - DAY))
    const ip = clientIp(req)
    const addressId = await attempt(res, sha256(`address:${ip}`), LIMITS.address)
    if (addressId === undefined) return
    const pair = sha256(`login:${ip}:${body.email}`)
    if ((await attempt(res, pair, LIMITS.login)) === undefined) return

    const user = await store.findUserByEmail(body.email)
    const correct = await verifyPassword(user?.passwordHash, body.password)
    // One message for both cases, so it does not reveal which emails have accounts.
    if (!user || !correct) return void res.status(401).json({ message: 'Wrong email or password.' })

    await store.clearAttempts(pair)
    await store.removeAttempt(addressId)
    await store.deleteExpiredSessions(user.id)
    await startSession(req, res, user.id, body.remember)
    res.json({ user: publicUser(user) })
  })

  router.post('/logout', async (req, res) => {
    const token = tokenOf(req)
    if (token) await store.deleteSession(sha256(token))
    res.clearCookie(SESSION_COOKIE, cookie).status(204).end()
  })

  router.get('/me', async (req, res) => {
    const user = await sessionUser(req)
    if (!user && tokenOf(req)) res.clearCookie(SESSION_COOKIE, cookie)
    res.json({ user: user ? publicUser(user) : null })
  })

  // Deleting asks for the password again: an unattended open session is not enough.
  router.delete('/me', async (req, res) => {
    const user = await sessionUser(req)
    if (!user) return void res.status(401).json({ message: 'Please log in again.' })
    const body = parse(deleteBody, req, res)
    if (!body) return
    const key = sha256(`delete:${user.id}`)
    if ((await attempt(res, key, LIMITS.login)) === undefined) return
    if (!(await verifyPassword(user.passwordHash, body.password)))
      return void res.status(403).json({ message: 'Wrong password.' })
    await store.deleteUser(user.id)
    await store.clearAttempts(key)
    res.clearCookie(SESSION_COOKIE, cookie).status(204).end()
  })

  return router
}
