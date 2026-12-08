import type { PrismaClient } from './generated/prisma/client.js'

/** What the API reads. Routes depend on this interface, so tests can run without a database. */
export interface Catalog {
  brands(): Promise<BrandDto[]>
  products(): Promise<ProductDto[]>
  ingredients(): Promise<IngredientDto[]>
}

export interface BrandDto {
  id: string
  name: string
  country: string
  founded: number
  tagline: string
}

export interface ProductDto {
  id: string
  slug: string
  name: string
  brandId: string
  gender: 'men' | 'women' | 'unisex'
  concentration: string
  family: string
  description: string
  notes: { top: string[]; heart: string[]; base: string[] }
  sizes: { ml: number; price: number }[]
  rating: number
  reviewCount: number
  isNew: boolean
}

export interface IngredientDto {
  id: string
  name: string
  description: string
}

/** A database row with its sizes, as Prisma returns it. */
export interface ProductRow extends Omit<ProductDto, 'notes' | 'sizes' | 'rating'> {
  topNotes: string[]
  heartNotes: string[]
  baseNotes: string[]
  sizes: { ml: number; priceCents: number }[]
  rating: { toString(): string }
  position: number
}

/** Turns a row into the shape the storefront expects: dollars, plain numbers, grouped notes. */
export function toProductDto(row: ProductRow): ProductDto {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brandId: row.brandId,
    gender: row.gender,
    concentration: row.concentration,
    family: row.family,
    description: row.description,
    notes: { top: row.topNotes, heart: row.heartNotes, base: row.baseNotes },
    sizes: row.sizes.map((s) => ({ ml: s.ml, price: s.priceCents / 100 })),
    rating: Number(row.rating.toString()),
    reviewCount: row.reviewCount,
    isNew: row.isNew,
  }
}

export function prismaCatalog(prisma: PrismaClient): Catalog {
  const byPosition = { position: 'asc' } as const
  return {
    brands: () => prisma.brand.findMany({ orderBy: byPosition, omit: { position: true } }),
    products: async () => {
      const rows = await prisma.product.findMany({
        orderBy: byPosition,
        include: { sizes: { orderBy: { ml: 'asc' } } },
      })
      return rows.map(toProductDto)
    },
    ingredients: () =>
      prisma.ingredient.findMany({ orderBy: byPosition, omit: { position: true } }),
  }
}
