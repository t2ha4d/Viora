// Turns the originals in assets-src/ into the optimised WebP files the app bundles.
// Run with `npm run images`; outputs go to src/assets/ and public/.
import { mkdirSync, readdirSync } from 'node:fs'
import { basename } from 'node:path'
import sharp from 'sharp'

const out = (dir) => mkdirSync(dir, { recursive: true })
out('src/assets/products')
out('src/assets/home')

// Product bottles: 300px for phones and small cards, 500px (the source size) for large screens.
for (const file of readdirSync('assets-src/products').filter((f) => f.endsWith('.png'))) {
  const slug = basename(file, '.png')
  for (const width of [300, 500]) {
    await sharp(`assets-src/products/${file}`)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(`src/assets/products/${slug}-${width}.webp`)
  }
}

// Hero art, in two widths for responsive srcset.
for (const width of [800, 1600]) {
  await sharp('assets-src/home/hero.png')
    .resize({ width })
    .webp({ quality: 72 })
    .toFile(`src/assets/home/hero-${width}.webp`)
}
await sharp('assets-src/home/floral-gold.png')
  .webp({ quality: 85 })
  .toFile('src/assets/home/floral-gold.webp')

// Logo: trim the transparent margins (the original is mostly empty canvas), 2x for the header.
const logo = sharp('assets-src/logo.png').trim()
const { width, height } = await logo
  .clone()
  .resize({ width: 280 })
  .toBuffer({ resolveWithObject: true })
  .then((r) => r.info)
await logo
  .clone()
  .resize({ width: 280 })
  .webp({ quality: 90, alphaQuality: 100 })
  .toFile('src/assets/viora-logo.webp')
console.log(`logo: ${width}x${height}`)
console.log('images optimised')
