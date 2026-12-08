import { Router, type ErrorRequestHandler, type Express, type RequestHandler } from 'express'
import helmetImport from 'helmet'
import type { Catalog } from './catalog.js'

// helmet ships two type files. Vercel's build reads the CommonJS one, where the function appears
// under `.default`; at run time the ES module's default import is the function itself.
const helmet = ((helmetImport as { default?: unknown }).default ??
  helmetImport) as () => RequestHandler

function catalogRoutes(catalog: Catalog) {
  const router = Router()
  // The catalogue rarely changes: let Vercel's CDN answer most requests without the database.
  router.use((_req, res, next) => {
    res.set('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600')
    next()
  })
  // Express 5 passes a rejected promise to the error handler by itself.
  router.get('/brands', async (_req, res) => void res.json(await catalog.brands()))
  router.get('/products', async (_req, res) => void res.json(await catalog.products()))
  router.get('/ingredients', async (_req, res) => void res.json(await catalog.ingredients()))
  return router
}

// Details go to the server log; the visitor only gets a safe message.
const handleError: ErrorRequestHandler = (error, _req, res, next) => {
  console.error(error)
  if (res.headersSent) return next(error)
  res.set('Cache-Control', 'no-store')
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}

export function registerRoutes(app: Express, catalog: Catalog): Express {
  app.use(helmet())
  app.get('/api/health', (_req, res) => void res.json({ ok: true }))
  app.use('/api', catalogRoutes(catalog))
  app.use((_req, res) => void res.status(404).json({ message: 'Not found.' }))
  app.use(handleError)
  return app
}
