import { brands, brandsById } from '@/data/brands'
import { ingredientList } from '@/data/ingredients'
import { catalog } from '@/data/products'
import { getProductImage } from '@/lib/productImage'
import type { Brand, Ingredient, Product } from '@/types'
import { getJson } from './http'
import { respond } from './mock'

export type IngredientRecord = Pick<Ingredient, 'id' | 'name' | 'description'>

/** Where the catalogue comes from. Filtering and sorting are the same for every source. */
export interface CatalogSource {
  products(): Promise<Product[]>
  brands(): Promise<Brand[]>
  ingredients(): Promise<IngredientRecord[]>
}

/** A product as it is stored: without the brand object and the image URLs. */
type ProductRecord = Omit<Product, 'brand' | 'image' | 'imageSrcSet'>

/** Images ship with the front end, so they are attached here, whatever the source. */
function resolveProduct(record: ProductRecord, brand: Brand): Product {
  const { src, srcSet } = getProductImage(record.slug)
  return { ...record, brand, image: src, imageSrcSet: srcSet }
}

const localProducts = catalog.map((p) => resolveProduct(p, brandsById[p.brandId]))

export const localSource: CatalogSource = {
  products: () => respond(localProducts),
  brands: () => respond([...brands]),
  ingredients: () => respond(ingredientList),
}

/** Shares one request between callers for a short while; a failure is never kept. */
function cached<T>(load: () => Promise<T>, ttlMs = 60_000): () => Promise<T> {
  let value: Promise<T> | undefined
  let expires = 0
  return () => {
    if (!value || Date.now() >= expires) {
      expires = Date.now() + ttlMs
      value = load().catch((error: unknown) => {
        value = undefined
        throw error
      })
    }
    return value
  }
}

export function createApiSource(): CatalogSource {
  const brandList = cached(() => getJson<Brand[]>('/brands'))
  const products = cached(async () => {
    const [records, all] = await Promise.all([getJson<ProductRecord[]>('/products'), brandList()])
    const byId = new Map(all.map((b) => [b.id, b]))
    return records.flatMap((record) => {
      const brand = byId.get(record.brandId)
      try {
        return brand ? [resolveProduct(record, brand)] : []
      } catch (error) {
        // One product without a photo must not take the whole shop down.
        console.warn(error)
        return []
      }
    })
  })
  return {
    products,
    brands: brandList,
    ingredients: cached(() => getJson<IngredientRecord[]>('/ingredients')),
  }
}
