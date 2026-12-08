import {
  applyFilters,
  DEFAULT_FILTERS,
  productsWithNote,
  relatedProducts,
  type CatalogFilters,
} from '@/lib/catalog'
import { getIngredientImage } from '@/lib/ingredientImage'
import type { Brand, Ingredient, Product } from '@/types'
import { createApiSource, localSource, type CatalogSource } from './catalogSource'
import { API_BASE_URL } from './config'

/** The contract the UI depends on. */
export interface ProductService {
  /** Filtered and sorted products. Called without filters it returns the whole catalogue. */
  getProducts(filters?: Partial<CatalogFilters>): Promise<Product[]>
  /** Resolves to null when no product has that slug. */
  getProduct(slug: string): Promise<Product | null>
  getProductsByIds(ids: string[]): Promise<Product[]>
  getNewArrivals(limit?: number): Promise<Product[]>
  getRelatedProducts(product: Product, limit?: number): Promise<Product[]>
  getBrands(): Promise<Brand[]>
  getIngredients(): Promise<Ingredient[]>
}

export function createProductService(source: CatalogSource): ProductService {
  return {
    getProducts: async (filters = {}) =>
      applyFilters(await source.products(), { ...DEFAULT_FILTERS, ...filters }),
    getProduct: async (slug) => (await source.products()).find((p) => p.slug === slug) ?? null,
    getProductsByIds: async (ids) => (await source.products()).filter((p) => ids.includes(p.id)),
    getNewArrivals: async (limit = 4) =>
      (await source.products()).filter((p) => p.isNew).slice(0, limit),
    getRelatedProducts: async (product, limit) =>
      relatedProducts(await source.products(), product, limit),
    getBrands: () => source.brands(),
    getIngredients: async () => {
      const [records, products] = await Promise.all([source.ingredients(), source.products()])
      return records.map((i) => ({
        ...i,
        ...getIngredientImage(i.id),
        products: productsWithNote(products, i.name),
      }))
    },
  }
}

/** Without VITE_API_BASE_URL the shop runs on its bundled catalogue, with no backend. */
export const productService = createProductService(API_BASE_URL ? createApiSource() : localSource)
