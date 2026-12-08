import { Prisma, type PrismaClient } from '../generated/prisma/client.js'

export interface UserRecord {
  id: string
  name: string
  email: string
  passwordHash: string
}

/** Everything the auth routes need from the database. */
export interface AuthStore {
  findUserByEmail(email: string): Promise<UserRecord | null>
  /** Resolves to null when the email is already taken. */
  createUser(data: Omit<UserRecord, 'id'>): Promise<UserRecord | null>
  /** Also removes the user's sessions. */
  deleteUser(id: string): Promise<void>
  createSession(userId: string, tokenHash: string, expiresAt: Date): Promise<void>
  /** The owner of a session that has not expired. */
  findSessionUser(tokenHash: string): Promise<UserRecord | null>
  deleteSession(tokenHash: string): Promise<void>
  deleteExpiredSessions(userId: string): Promise<void>
  /** Records an attempt and counts those under the same key since `since`, this one included. */
  addAttempt(key: string, since: Date): Promise<{ id: number; count: number }>
  removeAttempt(id: number): Promise<void>
  clearAttempts(key: string): Promise<void>
  pruneAttempts(before: Date): Promise<void>
}

export function prismaAuthStore(prisma: PrismaClient): AuthStore {
  return {
    findUserByEmail: (email) => prisma.user.findUnique({ where: { email } }),
    async createUser(data) {
      try {
        return await prisma.user.create({ data })
      } catch (error) {
        // P2002: the unique email already exists, even if two requests arrive together.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
          return null
        throw error
      }
    },
    async deleteUser(id) {
      await prisma.user.deleteMany({ where: { id } })
    },
    async createSession(userId, tokenHash, expiresAt) {
      await prisma.session.create({ data: { userId, tokenHash, expiresAt } })
    },
    async findSessionUser(tokenHash) {
      const session = await prisma.session.findFirst({
        where: { tokenHash, expiresAt: { gt: new Date() } },
        include: { user: true },
      })
      return session?.user ?? null
    },
    async deleteSession(tokenHash) {
      await prisma.session.deleteMany({ where: { tokenHash } })
    },
    async deleteExpiredSessions(userId) {
      await prisma.session.deleteMany({ where: { userId, expiresAt: { lte: new Date() } } })
    },
    async addAttempt(key, since) {
      const { id } = await prisma.loginAttempt.create({ data: { key } })
      const count = await prisma.loginAttempt.count({ where: { key, createdAt: { gte: since } } })
      return { id, count }
    },
    async removeAttempt(id) {
      await prisma.loginAttempt.deleteMany({ where: { id } })
    },
    async clearAttempts(key) {
      await prisma.loginAttempt.deleteMany({ where: { key } })
    },
    async pruneAttempts(before) {
      await prisma.loginAttempt.deleteMany({ where: { createdAt: { lt: before } } })
    },
  }
}
