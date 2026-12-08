// What every route that handles personal data shares.
import cookieParser from 'cookie-parser'
import { json, type Request, type RequestHandler, type Response } from 'express'
import type { z } from 'zod'
import { sha256 } from './auth/crypto.js'
import type { AuthStore } from './auth/store.js'

export const SESSION_COOKIE = 'viora_session'

// Personal answers must never be kept by a CDN or a shared cache.
const noStore: RequestHandler = (_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
}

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

export const privateRoute = (origins: string[]) => [
  noStore,
  sameSiteOnly(origins),
  json({ limit: '10kb' }),
  cookieParser(),
]

export const tokenOf = (req: Request): string | undefined => {
  const value: unknown = req.cookies?.[SESSION_COOKIE]
  return typeof value === 'string' && value ? value : undefined
}

export const sessionUser = async (store: AuthStore, req: Request) => {
  const token = tokenOf(req)
  return token ? store.findSessionUser(sha256(token)) : null
}

/** Parses the body, or answers 400 and returns undefined. */
export function parse<T>(schema: z.ZodType<T>, req: Request, res: Response): T | undefined {
  const result = schema.safeParse(req.body ?? {})
  if (result.success) return result.data
  res.status(400).json({ message: result.error.issues[0].message })
}
