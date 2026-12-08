import { createHash, randomBytes } from 'node:crypto'
import { hash, verify } from '@node-rs/argon2'

// OWASP's recommended minimum for argon2id (the library's default algorithm).
const ARGON2 = { memoryCost: 19_456, timeCost: 2, parallelism: 1 }

export const hashPassword = (password: string) => hash(password, ARGON2)

let dummyHash: Promise<string> | undefined

/**
 * Checks a password. Without a stored hash it still does the same work, so the response time
 * does not tell whether an account exists.
 */
export async function verifyPassword(stored: string | undefined, password: string) {
  dummyHash ??= hashPassword(randomBytes(32).toString('hex'))
  const matches = await verify(stored ?? (await dummyHash), password)
  return Boolean(stored) && matches
}

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')

export const newSessionToken = () => randomBytes(32).toString('base64url')
