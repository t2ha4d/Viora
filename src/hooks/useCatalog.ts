import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { CatalogFilters } from '@/lib/catalog'
import { productService } from '@/services'
import type { Product } from '@/types'

/** Query hooks over the product service: caching, loading and error states in one place. */

export const useBrands = () =>
  useQuery({ queryKey: ['brands'], queryFn: () => productService.getBrands(), staleTime: Infinity })

export const useIngredients = () =>
  useQuery({
    queryKey: ['ingredients'],
    queryFn: () => productService.getIngredients(),
    staleTime: Infinity,
  })

export const useProducts = (filters?: Partial<CatalogFilters>) =>
  useQuery({
    queryKey: ['products', filters ?? null],
    queryFn: () => productService.getProducts(filters),
    // Keep showing the previous results while a new search or filter loads, to avoid flicker.
    placeholderData: keepPreviousData,
  })

export const useProduct = (slug: string) =>
  useQuery({ queryKey: ['product', slug], queryFn: () => productService.getProduct(slug) })

export const useNewArrivals = (limit = 4) =>
  useQuery({
    queryKey: ['new-arrivals', limit],
    queryFn: () => productService.getNewArrivals(limit),
  })

export const useRelatedProducts = (product: Product | undefined) =>
  useQuery({
    queryKey: ['related', product?.id],
    queryFn: () => productService.getRelatedProducts(product!),
    enabled: Boolean(product),
  })

export const useProductsByIds = (ids: string[]) =>
  useQuery({
    queryKey: ['products-by-ids', [...ids].sort()],
    queryFn: () => productService.getProductsByIds(ids),
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
  })
