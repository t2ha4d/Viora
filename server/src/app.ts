// The entry Vercel looks for: a file that imports express and default-exports the app.
import express from 'express'
import { prismaAuthStore } from './auth/store.js'
import { prismaCatalog } from './catalog.js'
import { authSettings } from './config.js'
import { createPrisma } from './db.js'
import { registerRoutes } from './routes.js'
import { prismaShopStore } from './shop/store.js'

const prisma = createPrisma()

export default registerRoutes(express(), {
  catalog: prismaCatalog(prisma),
  auth: { store: prismaAuthStore(prisma), ...authSettings() },
  shop: prismaShopStore(prisma),
})
