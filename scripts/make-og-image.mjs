// Builds the 1200x630 social preview image (public/og-image.jpg) from the hero art and the logo.
import sharp from 'sharp'

const logo = await sharp('src/assets/viora-logo.png').trim().resize({ width: 300 }).toBuffer()

await sharp('legacy/img/4.png')
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .composite([{ input: logo, left: 60, top: 60 }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og-image.jpg')
