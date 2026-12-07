// Logos found in src/assets/brands/; a brand without a file is shown by name.
const files = import.meta.glob<string>('../assets/brands/*.svg', {
  eager: true,
  import: 'default',
})

export const getBrandLogo = (id: string): string | undefined => files[`../assets/brands/${id}.svg`]

/**
 * Heights, in rem, that make the logos look equally weighted; their shapes differ a lot, from the
 * very wide Burberry lettering to the tall YSL monogram.
 */
const heights: Record<string, number> = {
  dior: 1.5,
  chanel: 1.25,
  givenchy: 0.875,
  ysl: 3.5,
  'hugo-boss': 1,
  burberry: 0.875,
  gucci: 1.125,
  'jean-paul-gaultier': 2.5,
}

export const brandLogoHeight = (id: string, scale = 1) => `${(heights[id] ?? 1.25) * scale}rem`
