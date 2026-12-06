// Generates responsive WebP versions of the home hero (the original is a 2.4 MB PNG).
import sharp from 'sharp'

const input = 'legacy/img/4.png'
for (const width of [800, 1600]) {
  await sharp(input)
    .resize({ width })
    .webp({ quality: 72 })
    .toFile(`src/assets/home/hero-${width}.webp`)
}
await sharp('legacy/img/7.png').webp({ quality: 85 }).toFile('src/assets/home/floral-gold.webp')
