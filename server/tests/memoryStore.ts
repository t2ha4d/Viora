import type { AuthOptions } from '../src/auth/routes.js'
import type { AuthStore, UserRecord } from '../src/auth/store.js'

/** An in-memory stand-in for the database, with the same rules. */
export function memoryAuth(): AuthOptions & { sessions: Map<string, unknown> } {
  const users = new Map<string, UserRecord>()
  const sessions = new Map<string, { userId: string; expiresAt: Date }>()
  const attempts = new Map<number, { key: string; at: number }>()
  let nextId = 1

  const store: AuthStore = {
    findUserByEmail: async (email) => [...users.values()].find((u) => u.email === email) ?? null,
    async createUser(data) {
      if (await store.findUserByEmail(data.email)) return null
      const user = { ...data, id: String(nextId++) }
      users.set(user.id, user)
      return user
    },
    async deleteUser(id) {
      users.delete(id)
      for (const [hash, s] of sessions) if (s.userId === id) sessions.delete(hash)
    },
    async createSession(userId, tokenHash, expiresAt) {
      sessions.set(tokenHash, { userId, expiresAt })
    },
    async findSessionUser(tokenHash) {
      const session = sessions.get(tokenHash)
      if (!session || session.expiresAt.getTime() <= Date.now()) return null
      return users.get(session.userId) ?? null
    },
    async deleteSession(tokenHash) {
      sessions.delete(tokenHash)
    },
    async deleteExpiredSessions() {},
    async addAttempt(key, since) {
      const id = nextId++
      attempts.set(id, { key, at: Date.now() })
      const count = [...attempts.values()].filter(
        (a) => a.key === key && a.at >= since.getTime(),
      ).length
      return { id, count }
    },
    async removeAttempt(id) {
      attempts.delete(id)
    },
    async clearAttempts(key) {
      for (const [id, a] of attempts) if (a.key === key) attempts.delete(id)
    },
    async pruneAttempts() {},
  }

  return {
    store,
    sessions,
    origins: ['https://shop.test', 'https://viora-*-team.vercel.app'],
    secureCookies: true,
    clientIp: (req) => req.get('x-test-ip') ?? '10.0.0.1',
  }
}
