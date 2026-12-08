// The entry Vercel looks for: a file that imports express and default-exports the app.
import express from 'express'
import { prismaCatalog } from './catalog.js'
import { createPrisma } from './db.js'
import { registerRoutes } from './routes.js'

export default registerRoutes(express(), prismaCatalog(createPrisma()))
