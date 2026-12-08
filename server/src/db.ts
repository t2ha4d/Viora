import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from './generated/prisma/client.js'

/** Creating the client opens no connection; the first query does. */
export const createPrisma = (connectionString = process.env.DATABASE_URL) =>
  new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
