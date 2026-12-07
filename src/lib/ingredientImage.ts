// Picks up the optional photos produced by `npm run images`.
const files = import.meta.glob<string>('../assets/ingredients/*.webp', {
  eager: true,
  import: 'default',
})

export function getIngredientImage(id: string) {
  const small = files[`../assets/ingredients/${id}-800.webp`]
  const large = files[`../assets/ingredients/${id}-1600.webp`]
  if (!small || !large) return {}
  return { image: large, imageSrcSet: `${small} 800w, ${large} 1600w` }
}
