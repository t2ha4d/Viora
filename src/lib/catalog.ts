import type { Gender, Product, ScentFamily } from '@/types'

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name', label: 'Name: A to Z' },
] as const

export type SortKey = (typeof SORT_OPTIONS)[number]['value']

export interface CatalogFilters {
  q: string
  brands: string[]
  gender: Gender | null
  family: ScentFamily | null
  /** Upper bound on the starting price, or null for no limit. */
  maxPrice: number | null
  sort: SortKey
}

export const DEFAULT_FILTERS: CatalogFilters = {
  q: '',
  brands: [],
  gender: null,
  family: null,
  maxPrice: null,
  sort: 'featured',
}

const GENDERS: Gender[] = ['women', 'men', 'unisex']

export const SCENT_FAMILIES: ScentFamily[] = [
  'Floral',
  'Oriental',
  'Woody',
  'Aromatic',
  'Fruity',
  'Fresh',
]

/** The price shown on cards: the cheapest available size. */
export const startingPrice = (p: Product) => Math.min(...p.sizes.map((s) => s.price))

/** Reads filters from URL params, ignoring anything invalid. */
export function parseFilters(params: URLSearchParams): CatalogFilters {
  const gender = params.get('gender') as Gender | null
  const sort = params.get('sort') as SortKey | null
  const max = Number(params.get('max'))
  const family = params.get('family')?.toLowerCase()
  return {
    q: params.get('q') ?? '',
    // Unknown ids are kept: they match nothing, and the UI shows its empty state.
    brands: (params.get('brand') ?? '').split(',').filter(Boolean),
    gender: gender && GENDERS.includes(gender) ? gender : null,
    family: SCENT_FAMILIES.find((f) => f.toLowerCase() === family) ?? null,
    maxPrice: Number.isFinite(max) && max > 0 ? max : null,
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortKey) : 'featured',
  }
}

/** Serialises filters, leaving out defaults so URLs stay short. */
export function toSearchParams(f: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (f.q.trim()) params.set('q', f.q)
  if (f.brands.length) params.set('brand', f.brands.join(','))
  if (f.gender) params.set('gender', f.gender)
  if (f.family) params.set('family', f.family.toLowerCase())
  if (f.maxPrice !== null) params.set('max', String(f.maxPrice))
  if (f.sort !== 'featured') params.set('sort', f.sort)
  return params
}

function searchText(p: Product): string {
  return [
    p.brand.name,
    p.name,
    p.concentration,
    p.family,
    ...p.notes.top,
    ...p.notes.heart,
    ...p.notes.base,
  ]
    .join(' ')
    .toLowerCase()
}

export function applyFilters(products: Product[], f: CatalogFilters): Product[] {
  const tokens = f.q.toLowerCase().split(/\s+/).filter(Boolean)

  const result = products.filter((p) => {
    if (f.brands.length && !f.brands.includes(p.brandId)) return false
    if (f.gender && p.gender !== f.gender && p.gender !== 'unisex') return false
    if (f.maxPrice !== null && startingPrice(p) > f.maxPrice) return false
    if (f.family && p.family !== f.family) return false
    if (tokens.length) {
      const text = searchText(p)
      if (!tokens.every((t) => text.includes(t))) return false
    }
    return true
  })

  return sortProducts(result, f.sort)
}

export function sortProducts(products: Product[], sort: SortKey): Product[] {
  const list = [...products]
  switch (sort) {
    case 'newest':
      return list.sort((a, b) => Number(b.isNew) - Number(a.isNew))
    case 'price-asc':
      return list.sort((a, b) => startingPrice(a) - startingPrice(b))
    case 'price-desc':
      return list.sort((a, b) => startingPrice(b) - startingPrice(a))
    case 'rating':
      return list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name))
    default:
      return list
  }
}

export function countActiveFilters(f: CatalogFilters): number {
  const single = [f.gender, f.family, f.maxPrice, f.q.trim() || null]
  return f.brands.length + single.filter((value) => value !== null).length
}

export function productsWithNote(products: Product[], note: string): Product[] {
  const wanted = note.toLowerCase()
  return products.filter((p) =>
    [...p.notes.top, ...p.notes.heart, ...p.notes.base].some((n) => n.toLowerCase() === wanted),
  )
}

/** Same-brand products first, then same-gender ones, never the product itself. */
export function relatedProducts(products: Product[], product: Product, limit = 4): Product[] {
  const others = products.filter((p) => p.id !== product.id)
  const sameBrand = others.filter((p) => p.brandId === product.brandId)
  const sameGender = others.filter(
    (p) => p.brandId !== product.brandId && p.gender === product.gender,
  )
  return [...sameBrand, ...sameGender].slice(0, limit)
}
