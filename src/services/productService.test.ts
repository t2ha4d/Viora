import { describe, expect, it } from 'vitest'
import { catalog } from '@/data/products'
import { productService } from './productService'

describe('productService', () => {
  it('returns the whole catalogue with resolved brand and image', async () => {
    const products = await productService.getProducts()
    expect(products).toHaveLength(catalog.length)
    for (const p of products) {
      expect(p.brand.id).toBe(p.brandId)
      expect(p.image).toBeTruthy()
    }
  })

  it('applies partial filters', async () => {
    const gucci = await productService.getProducts({ brands: ['gucci'] })
    expect(gucci.length).toBeGreaterThan(0)
    expect(gucci.every((p) => p.brandId === 'gucci')).toBe(true)
  })

  it('finds a product by slug and resolves null for unknown slugs', async () => {
    const [first] = await productService.getProducts()
    expect((await productService.getProduct(first.slug))?.id).toBe(first.id)
    expect(await productService.getProduct('does-not-exist')).toBeNull()
  })

  it('looks products up by id, ignoring unknown ids', async () => {
    const found = await productService.getProductsByIds(['p01', 'nope'])
    expect(found.map((p) => p.id)).toEqual(['p01'])
  })

  it('returns only new arrivals, respecting the limit', async () => {
    const arrivals = await productService.getNewArrivals(2)
    expect(arrivals.length).toBeLessThanOrEqual(2)
    expect(arrivals.every((p) => p.isNew)).toBe(true)
  })

  it('returns related products that exclude the product itself', async () => {
    const [first] = await productService.getProducts()
    const related = await productService.getRelatedProducts(first)
    expect(related.length).toBeGreaterThan(0)
    expect(related.some((p) => p.id === first.id)).toBe(false)
  })

  it('links every signature ingredient to perfumes that really list it', async () => {
    const ingredients = await productService.getIngredients()
    expect(ingredients.map((i) => i.name)).toEqual([
      'Saffron',
      'Rose',
      'Vanilla',
      'Sandalwood',
      'Leather',
    ])
    for (const { name, products } of ingredients) {
      expect(products.length).toBeGreaterThan(0)
      for (const p of products)
        expect([...p.notes.top, ...p.notes.heart, ...p.notes.base]).toContain(name)
    }
  })

  it('lists every brand that has products', async () => {
    const brands = await productService.getBrands()
    const used = new Set(catalog.map((p) => p.brandId))
    for (const id of used) expect(brands.some((b) => b.id === id)).toBe(true)
  })
})
