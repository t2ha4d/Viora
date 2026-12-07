import { describe, expect, it } from 'vitest'
import { catalog } from '@/data/products'
import { brandsById } from '@/data/brands'
import { makeProduct } from '@/test/fixtures'
import type { Product } from '@/types'
import { AUDIENCES, BUDGETS, FEELINGS, recommend } from './scentQuiz'

const perfume = (id: string, over: Partial<Product> & { price?: number }) =>
  makeProduct({
    id,
    slug: id,
    name: id,
    sizes: [{ ml: 50, price: over.price ?? 100 }],
    ...over,
  })

const shelf = [
  perfume('floral-cheap', { family: 'Floral', gender: 'women', price: 80 }),
  perfume('floral-dear', { family: 'Floral', gender: 'women', price: 150 }),
  perfume('woody-mid', { family: 'Woody', gender: 'men', price: 100 }),
  perfume('woody-any', { family: 'Woody', gender: 'unisex', price: 100, rating: 3 }),
  perfume('oriental-mid', { family: 'Oriental', gender: 'women', price: 110 }),
]
const ids = (list: ReturnType<typeof recommend>) => list.map((s) => s.product.id)

describe('recommend', () => {
  it('never suggests a perfume made for someone else, but keeps unisex ones', () => {
    const forHim = ids(recommend(shelf, { audience: 'him', family: 'Floral', budget: 'any' }))
    expect(forHim).toEqual(['woody-mid', 'woody-any'])
    const forHer = ids(recommend(shelf, { audience: 'her', family: 'Woody', budget: 'any' }))
    expect(forHer).not.toContain('woody-mid')
    expect(forHer[0]).toBe('woody-any')
  })

  it('puts the chosen family first, then the budget', () => {
    const result = recommend(shelf, { audience: 'her', family: 'Floral', budget: 'under-90' })
    expect(ids(result)).toEqual(['floral-cheap', 'floral-dear', 'woody-any'])
  })

  it('explains each suggestion truthfully', () => {
    const [first, second, third] = recommend(shelf, {
      audience: 'her',
      family: 'Floral',
      budget: 'under-90',
    })
    expect(first.reasons[0]).toBe('Floral: the soft and romantic mood you chose')
    expect(first.reasons[1]).toBe('Starts at $80, within your budget')
    expect(second.reasons[1]).toBe('Starts at $150, above your budget')
    expect(third.reasons[0]).toBe('Woody, a different direction from floral')
    expect(first.reasons[2]).toBe('Notes of rose and cedar')
  })

  it('says when a price is below the chosen range', () => {
    const [first] = recommend(shelf, { audience: 'her', family: 'Floral', budget: 'over-120' })
    expect(first.product.id).toBe('floral-dear')
    const cheap = recommend(shelf, { audience: 'her', family: 'Floral', budget: 'over-120' })[1]
    expect(cheap.reasons[1]).toBe('Starts at $80, below your budget')
  })

  it('gives three perfumes for every possible set of answers from the real catalogue', () => {
    const catalogue = catalog.map((p) => ({ ...p, brand: brandsById[p.brandId], image: '' }))
    for (const audience of AUDIENCES) {
      for (const family of FEELINGS) {
        for (const budget of BUDGETS) {
          const result = recommend(catalogue, {
            audience: audience.value,
            family: family.value,
            budget: budget.value,
          })
          expect(result).toHaveLength(3)
          expect(new Set(ids(result)).size).toBe(3)
        }
      }
    }
  })
})
