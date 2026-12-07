import { formatPrice } from '@/lib/format'
import type { Product, ScentFamily } from '@/types'
import { startingPrice } from './catalog'

export type Audience = 'her' | 'him' | 'anyone'
export type Budget = 'under-90' | '90-120' | 'over-120' | 'any'

export interface QuizAnswers {
  audience: Audience
  family: ScentFamily
  budget: Budget
}

export const AUDIENCES: { value: Audience; label: string }[] = [
  { value: 'her', label: 'For her' },
  { value: 'him', label: 'For him' },
  { value: 'anyone', label: 'For anyone' },
]

export const FEELINGS: { value: ScentFamily; label: string; hint: string }[] = [
  { value: 'Floral', label: 'Soft and romantic', hint: 'Floral' },
  { value: 'Oriental', label: 'Warm and mysterious', hint: 'Oriental' },
  { value: 'Woody', label: 'Calm and confident', hint: 'Woody' },
  { value: 'Aromatic', label: 'Fresh and crisp', hint: 'Aromatic' },
  { value: 'Fruity', label: 'Bright and playful', hint: 'Fruity' },
]

/** Ranges are compared with a perfume's starting price. */
export const BUDGETS: { value: Budget; label: string; min: number; max: number }[] = [
  { value: 'under-90', label: 'Under $90', min: 0, max: 89 },
  { value: '90-120', label: '$90 to $120', min: 90, max: 120 },
  { value: 'over-120', label: 'Over $120', min: 121, max: Infinity },
  { value: 'any', label: 'Any budget', min: 0, max: Infinity },
]

export interface Suggestion {
  product: Product
  reasons: string[]
}

const suits = (product: Product, audience: Audience) =>
  audience === 'anyone' ||
  product.gender === 'unisex' ||
  product.gender === (audience === 'her' ? 'women' : 'men')

/** How far a price is from the budget, in dollars; 0 inside it. */
function distance(price: number, budget: Budget) {
  const { min, max } = BUDGETS.find((b) => b.value === budget)!
  return price < min ? min - price : price > max ? price - max : 0
}

function explain(product: Product, { family, budget }: QuizAnswers): string[] {
  const price = startingPrice(product)
  const feeling = FEELINGS.find((f) => f.value === family)!
  const range = BUDGETS.find((b) => b.value === budget)!
  const notes = [product.notes.heart[0], product.notes.base[0]].filter(Boolean)

  const mood =
    product.family === family
      ? `${family}: the ${feeling.label.toLowerCase()} mood you chose`
      : `${product.family}, a different direction from ${family.toLowerCase()}`
  const cost =
    budget === 'any'
      ? `Starts at ${formatPrice(price)}`
      : distance(price, budget) === 0
        ? `Starts at ${formatPrice(price)}, within your budget`
        : `Starts at ${formatPrice(price)}, ${price > range.max ? 'above' : 'below'} your budget`

  return [mood, cost, `Notes of ${notes.join(' and ').toLowerCase()}`]
}

/**
 * Up to three perfumes for the answers. Who it is for is a hard rule. After that, the chosen
 * family counts most, then how close the price is to the budget, then the rating.
 */
export function recommend(products: Product[], answers: QuizAnswers): Suggestion[] {
  const score = (product: Product) => {
    const off = distance(startingPrice(product), answers.budget)
    return (product.family === answers.family ? 100 : 0) + (off === 0 ? 50 : Math.max(0, 40 - off))
  }
  return products
    .filter((product) => suits(product, answers.audience))
    .sort((a, b) => score(b) - score(a) || b.rating - a.rating || a.name.localeCompare(b.name))
    .slice(0, 3)
    .map((product) => ({ product, reasons: explain(product, answers) }))
}
