// Logos found in src/assets/brands/; a brand without a file is shown by name.
const files = import.meta.glob<string>('../assets/brands/*.svg', {
  eager: true,
  import: 'default',
})

export const getBrandLogo = (id: string): string | undefined => files[`../assets/brands/${id}.svg`]
