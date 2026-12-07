const images = import.meta.glob<string>('../assets/products/*.webp', {
  eager: true,
  import: 'default',
})

export interface ProductImageUrls {
  /** The largest version, used as the plain `src` fallback. */
  src: string
  /** All widths, for the `srcset` attribute. */
  srcSet: string
}

const FILE_NAME = /([^/]+)-(\d+)\.webp$/

/** Resolves a product slug to its bundled images (`<slug>-300.webp` and `<slug>-500.webp`). */
export function getProductImage(slug: string): ProductImageUrls {
  const variants = Object.entries(images)
    .flatMap(([path, url]) => {
      const match = FILE_NAME.exec(path)
      return match && match[1] === slug ? [{ url, width: Number(match[2]) }] : []
    })
    .sort((a, b) => a.width - b.width)

  if (variants.length === 0) throw new Error(`Missing product image for "${slug}"`)
  return {
    src: variants[variants.length - 1].url,
    srcSet: variants.map((v) => `${v.url} ${v.width}w`).join(', '),
  }
}

// Photos with a white background instead of a transparent one, until the files are replaced.
const WHITE_BACKGROUND = new Set(['burberry-her-elixir'])

export const hasWhiteBackground = (slug: string) => WHITE_BACKGROUND.has(slug)
