import { describe, expect, it } from 'vitest'
import { brandsById } from '@/data/brands'
import { makeProduct } from '@/test/fixtures'
import {
  applyFilters,
  countActiveFilters,
  DEFAULT_FILTERS,
  parseFilters,
  relatedProducts,
  startingPrice,
  toSearchParams,
} from './catalog'

const dior = makeProduct({ id: 'a', name: 'Sauvage', gender: 'men', rating: 4.2, isNew: true })
const chanel = makeProduct({
  id: 'b',
  name: 'Gabrielle',
  brandId: 'chanel',
  brand: brandsById.chanel,
  gender: 'women',
  sizes: [{ ml: 50, price: 140 }],
  rating: 4.9,
  notes: { top: ['Grapefruit'], heart: ['Jasmine'], base: ['Musk'] },
})
const uni = makeProduct({ id: 'c', name: 'Neutral', sizes: [{ ml: 30, price: 60 }], rating: 4.0 })
const all = [dior, chanel, uni]

describe('startingPrice', () => {
  it('is the cheapest size', () => expect(startingPrice(dior)).toBe(100))
})

describe('parseFilters / toSearchParams', () => {
  it('returns defaults for empty params', () => {
    expect(parseFilters(new URLSearchParams())).toEqual(DEFAULT_FILTERS)
  })

  it('ignores invalid gender, sort and max', () => {
    const f = parseFilters(new URLSearchParams('gender=alien&sort=zzz&max=-5'))
    expect(f.gender).toBeNull()
    expect(f.sort).toBe('featured')
    expect(f.maxPrice).toBeNull()
    expect(parseFilters(new URLSearchParams('max=abc')).maxPrice).toBeNull()
    expect(parseFilters(new URLSearchParams('family=smoky')).family).toBeNull()
  })

  it('round-trips and omits defaults', () => {
    const f = {
      q: 'rose',
      brands: ['dior', 'chanel'],
      gender: 'women' as const,
      family: 'Floral' as const,
      maxPrice: 120,
      sort: 'price-asc' as const,
    }
    const params = toSearchParams(f)
    expect(parseFilters(params)).toEqual(f)
    expect(toSearchParams(DEFAULT_FILTERS).toString()).toBe('')
  })
})

describe('applyFilters', () => {
  it('filters by brand', () => {
    expect(applyFilters(all, { ...DEFAULT_FILTERS, brands: ['chanel'] })).toEqual([chanel])
  })

  it('keeps unisex products when filtering by gender', () => {
    const ids = applyFilters(all, { ...DEFAULT_FILTERS, gender: 'men' }).map((p) => p.id)
    expect(ids).toEqual(['a', 'c'])
  })

  it('filters by max starting price', () => {
    const ids = applyFilters(all, { ...DEFAULT_FILTERS, maxPrice: 100 }).map((p) => p.id)
    expect(ids).toEqual(['a', 'c'])
  })

  it('searches names, brands and notes, all tokens required, case-insensitive', () => {
    expect(applyFilters(all, { ...DEFAULT_FILTERS, q: 'JASMINE' })).toEqual([chanel])
    expect(applyFilters(all, { ...DEFAULT_FILTERS, q: 'chanel gabrielle' })).toEqual([chanel])
    expect(applyFilters(all, { ...DEFAULT_FILTERS, q: 'chanel sauvage' })).toEqual([])
  })

  it('sorts without mutating the input', () => {
    const copy = [...all]
    const asc = applyFilters(all, { ...DEFAULT_FILTERS, sort: 'price-asc' }).map((p) => p.id)
    expect(asc).toEqual(['c', 'a', 'b'])
    expect(applyFilters(all, { ...DEFAULT_FILTERS, sort: 'price-desc' })[0].id).toBe('b')
    expect(applyFilters(all, { ...DEFAULT_FILTERS, sort: 'rating' })[0].id).toBe('b')
    expect(applyFilters(all, { ...DEFAULT_FILTERS, sort: 'name' }).map((p) => p.name)).toEqual([
      'Gabrielle',
      'Neutral',
      'Sauvage',
    ])
    expect(applyFilters(all, { ...DEFAULT_FILTERS, sort: 'newest' })[0].id).toBe('a')
    expect(all).toEqual(copy)
  })
})

describe('family filter', () => {
  it('reads the family case-insensitively and filters by it', () => {
    const filters = parseFilters(new URLSearchParams('family=floral'))
    expect(filters.family).toBe('Floral')
    const rose = makeProduct({ id: 'f', family: 'Floral' })
    expect(applyFilters([...all, rose], filters)).toEqual([rose])
  })
})

describe('countActiveFilters', () => {
  it('counts each active filter', () => {
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0)
    expect(
      countActiveFilters({ ...DEFAULT_FILTERS, brands: ['a', 'b'], gender: 'men', q: 'x' }),
    ).toBe(4)
  })
})

describe('relatedProducts', () => {
  it('puts same brand first, excludes itself and respects the limit', () => {
    const sibling = makeProduct({ id: 'd', name: 'Sibling' })
    const result = relatedProducts([dior, chanel, uni, sibling], dior, 2)
    expect(result.map((p) => p.id)).toEqual(['c', 'd'])
    expect(result.find((p) => p.id === dior.id)).toBeUndefined()
  })
})
