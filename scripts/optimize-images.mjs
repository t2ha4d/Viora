// Turns the originals in assets-src/ into the optimised WebP files the app bundles.
// Run with `npm run images`; outputs go to src/assets/ and public/.
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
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

// The Viora bottle in the hero, as two layers (open bottle, cap) from scripts/cut-out-viora.mjs.
for (const [name, source] of [
  ['open', 'assets-src/home/viora-bottle-open.png'],
  ['cap', 'assets-src/home/viora-cap.png'],
]) {
  for (const width of [280, 400, 540]) {
    const layer = sharp(source).resize({ width })
    await layer
      .clone()
      .avif({ quality: 62, effort: 6 })
      .toFile(`src/assets/home/viora-${name}-${width}.avif`)
    await layer
      .clone()
      .webp({ quality: 84, alphaQuality: 90 })
      .toFile(`src/assets/home/viora-${name}-${width}.webp`)
  }
}

// Family stage bottles, trimmed so they can be positioned precisely. For the first one, a sharper
// cut-out (assets-src/home/hero-bottle.png) takes priority over the catalogue image.
const floralSource = existsSync('assets-src/home/hero-bottle.png')
  ? 'assets-src/home/hero-bottle.png'
  : 'assets-src/products/chanel-gabrielle-edp.png'
const stageBottles = {
  'bottle-floral': floralSource,
  'bottle-woody': 'assets-src/products/chanel-bleu-de-chanel-parfum.png',
  'bottle-oriental': 'assets-src/products/chanel-coco-mademoiselle-intense-edp.png',
}
for (const [name, source] of Object.entries(stageBottles)) {
  const trimmed = await sharp(source).trim().toBuffer()
  await sharp(trimmed)
    .resize({ height: 1000, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 100 })
    .toFile(`src/assets/home/${name}.webp`)
}

// Optional photos behind the three family stages; gradients are used while they are missing.
for (const stage of ['floral', 'woody', 'oriental']) {
  const source = `assets-src/home/story-${stage}.jpg`
  if (!existsSync(source)) continue
  await sharp(source)
    .resize({ width: 1100, height: 1300, fit: 'cover' })
    .webp({ quality: 74 })
    .toFile(`src/assets/home/story-${stage}.webp`)
}

// Optional ingredient photos (assets-src/ingredients/<id>.jpg), in two widths.
for (const id of ['saffron', 'rose', 'vanilla', 'sandalwood', 'leather']) {
  const source = `assets-src/ingredients/${id}.jpg`
  if (!existsSync(source)) continue
  out('src/assets/ingredients')
  for (const width of [800, 1600]) {
    await sharp(source)
      .resize({ width, height: Math.round(width * 0.625), fit: 'cover' })
      .webp({ quality: 72 })
      .toFile(`src/assets/ingredients/${id}-${width}.webp`)
  }
}

// Optional footer backdrop.
if (existsSync('assets-src/home/footer-bg.jpg')) {
  await sharp('assets-src/home/footer-bg.jpg')
    .resize({ width: 1800, withoutEnlargement: true })
    .webp({ quality: 68 })
    .toFile('src/assets/home/footer-bg.webp')
}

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
