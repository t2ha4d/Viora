import express from 'express'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'
import { toProductDto, type Catalog } from '../src/catalog.js'
import { registerRoutes } from '../src/routes.js'
import { memoryShop } from './memoryShop.js'
import { memoryAuth } from './memoryStore.js'

const fake: Catalog = {
  brands: async () => [
    { id: 'dior', name: 'Dior', country: 'France', founded: 1946, tagline: 't' },
  ],
  products: async () => [],
  ingredients: async () => [],
}
const app = (overrides: Partial<Catalog> = {}) =>
  registerRoutes(express(), {
    catalog: { ...fake, ...overrides },
    auth: memoryAuth(),
    shop: memoryShop(),
  })

describe('API', () => {
  it('serves brands with a CDN cache header', async () => {
    const res = await request(app()).get('/api/brands')
    expect(res.status).toBe(200)
    expect(res.body[0].id).toBe('dior')
    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['cache-control']).toContain('s-maxage=300')
  })

  it('answers unknown paths with a JSON 404', async () => {
    const res = await request(app()).get('/api/nope')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ message: 'Not found.' })
  })

  it('hides database errors and does not cache them', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failing = app({
      products: () => Promise.reject(new Error('password authentication failed for "neondb"')),
    })
    const res = await request(failing).get('/api/products')
    expect(res.status).toBe(500)
    expect(res.text).not.toContain('password')
    expect(res.headers['cache-control']).toBe('no-store')
    log.mockRestore()
  })
})

describe('toProductDto', () => {
  it('converts cents to dollars and groups the notes', () => {
    const dto = toProductDto({
      id: 'p01',
      slug: 's',
      name: 'n',
      brandId: 'dior',
      gender: 'women',
      concentration: 'Parfum',
      family: 'Floral',
      description: 'd',
      topNotes: ['Pear'],
      heartNotes: ['Rose'],
      baseNotes: ['Musk'],
      sizes: [{ ml: 50, priceCents: 12000 }],
      rating: { toString: () => '4.8' },
      reviewCount: 3,
      isNew: false,
      position: 0,
    })
    expect(dto.sizes).toEqual([{ ml: 50, price: 120 }])
    expect(dto.notes).toEqual({ top: ['Pear'], heart: ['Rose'], base: ['Musk'] })
    expect(dto.rating).toBe(4.8)
    expect(dto).not.toHaveProperty('position')
  })
})
