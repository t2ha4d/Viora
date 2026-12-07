import { brands, brandsById } from '@/data/brands'
import { ingredientList } from '@/data/ingredients'
import { catalog } from '@/data/products'
import {
  applyFilters,
  DEFAULT_FILTERS,
  productsWithNote,
  relatedProducts,
  type CatalogFilters,
} from '@/lib/catalog'
import { getIngredientImage } from '@/lib/ingredientImage'
import { getProductImage } from '@/lib/productImage'
import type { Brand, Ingredient, Product } from '@/types'
import { respond } from './mock'

/**
 * The contract the UI depends on. To move to a real API, implement this interface with
 * fetch calls and change the export at the bottom; no page or component needs to change.
 */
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

const products: Product[] = catalog.map((p) => {
  const { src, srcSet } = getProductImage(p.slug)
  return { ...p, brand: brandsById[p.brandId], image: src, imageSrcSet: srcSet }
})

const localProductService: ProductService = {
  getProducts: (filters = {}) =>
    respond(applyFilters(products, { ...DEFAULT_FILTERS, ...filters })),
  getProduct: (slug) => respond(products.find((p) => p.slug === slug) ?? null),
  getProductsByIds: (ids) => respond(products.filter((p) => ids.includes(p.id))),
  getNewArrivals: (limit = 4) => respond(products.filter((p) => p.isNew).slice(0, limit)),
  getRelatedProducts: (product, limit) => respond(relatedProducts(products, product, limit)),
  getBrands: () => respond([...brands]),
  getIngredients: () =>
    respond(
      ingredientList.map((i) => ({
        ...i,
        ...getIngredientImage(i.id),
        products: productsWithNote(products, i.name),
      })),
    ),
}

export const productService: ProductService = localProductService
