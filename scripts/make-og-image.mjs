// Builds the 1200x630 social preview image (public/og-image.jpg) from the hero art and the logo.
import sharp from 'sharp'

const logo = await sharp('assets-src/logo.png').trim().resize({ width: 300 }).toBuffer()

await sharp('assets-src/home/hero.png')
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .composite([{ input: logo, left: 60, top: 60 }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og-image.jpg')
