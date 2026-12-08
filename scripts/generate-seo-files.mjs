// Writes public/robots.txt and public/sitemap.xml. Runs before every build (see "prebuild").
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

// Node strips the types from these data files, so the sitemap always matches the catalogue.
const { catalog: products } = await import(pathToFileURL(resolve('src/data/products.ts')).href)
const { brands } = await import(pathToFileURL(resolve('src/data/brands.ts')).href)

const site = (process.env.VITE_SITE_URL || 'https://viora.example.com').replace(/\/$/, '')
const paths = [
  '/',
  '/collection',
  '/brands',
  ...brands.map((b) => `/collection?brand=${b.id}`),
  ...products.map((p) => `/product/${p.slug}`),
]

const escape = (s) => s.replace(/&/g, '&amp;')
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${escape(site + p)}</loc></url>`).join('\n')}
</urlset>
`

writeFileSync('public/sitemap.xml', xml)
writeFileSync(
  'public/robots.txt',
  `User-agent: *\nAllow: /\nDisallow: /cart\nDisallow: /login\nDisallow: /signup\nDisallow: /account\n\nSitemap: ${site}/sitemap.xml\n`,
)
console.log(`SEO files written for ${site} (${paths.length} URLs)`)
