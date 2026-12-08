import { Router, type ErrorRequestHandler, type Express, type RequestHandler } from 'express'
import helmetImport from 'helmet'
import { authRoutes, type AuthOptions } from './auth/routes.js'
import type { Catalog } from './catalog.js'
import { shopRoutes } from './shop/routes.js'
import type { ShopStore } from './shop/store.js'

// helmet ships two type files. Vercel's build reads the CommonJS one, where the function appears
// under `.default`; at run time the ES module's default import is the function itself.
const helmet = ((helmetImport as { default?: unknown }).default ??
  helmetImport) as () => RequestHandler

// The catalogue rarely changes: let Vercel's CDN answer most requests without the database.
const cached: RequestHandler = (_req, res, next) => {
  res.set('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600')
  next()
}

function catalogRoutes(catalog: Catalog) {
  const router = Router()
  // Express 5 passes a rejected promise to the error handler by itself.
  router.get('/brands', cached, async (_req, res) => void res.json(await catalog.brands()))
  router.get('/products', cached, async (_req, res) => void res.json(await catalog.products()))
  router.get('/ingredients', cached, async (_req, res) => {
    res.json(await catalog.ingredients())
  })
  return router
}

// Details go to the server log; the visitor only gets a safe message.
const handleError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error)
  res.set('Cache-Control', 'no-store')
  // A body that is too large or not valid JSON is the sender's mistake, and not worth logging.
  const status = (error as { status?: number }).status
  if (status && status >= 400 && status < 500)
    return void res.status(status).json({ message: 'Invalid request.' })
  console.error(error)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}

export function registerRoutes(
  app: Express,
  { catalog, auth, shop }: { catalog: Catalog; auth: AuthOptions; shop: ShopStore },
): Express {
  app.use(helmet())
  app.get('/api/health', (_req, res) => void res.json({ ok: true }))
  app.use('/api/auth', authRoutes(auth))
  app.use('/api', catalogRoutes(catalog))
  app.use('/api', shopRoutes({ store: shop, auth: auth.store, origins: auth.origins }))
  app.use((_req, res) => void res.status(404).json({ message: 'Not found.' }))
  app.use(handleError)
  return app
}
