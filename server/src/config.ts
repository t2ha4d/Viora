import type { Request } from 'express'

/** Settings the auth routes take from the environment. */
export function authSettings(env = process.env) {
  const onVercel = Boolean(env.VERCEL)
  return {
    // Unset means local development only: a deployment without APP_ORIGINS refuses all changes.
    origins: (env.APP_ORIGINS ?? 'http://localhost:5173,http://localhost:4173')
      .split(',')
      .map((origin) => origin.trim().replace(/\/$/, ''))
      .filter(Boolean),
    secureCookies: onVercel,
    // Vercel writes x-real-ip itself; anywhere else a visitor could send any value.
    clientIp: (req: Request) =>
      (onVercel ? req.get('x-real-ip') : undefined) ?? req.socket.remoteAddress ?? 'unknown',
  }
}
