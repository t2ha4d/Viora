const images = import.meta.glob<string>('../assets/products/*.{png,webp}', {
  eager: true,
  import: 'default',
})

/** Resolves a product slug to its bundled image URL. */
export function getProductImage(slug: string): string {
  const entry = Object.entries(images).find(([path]) => path.includes(`/${slug}.`))
  if (!entry) throw new Error(`Missing product image for "${slug}"`)
  return entry[1]
}
