import { brandsById } from '@/data/brands'
import type { Product } from '@/types'

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'x1',
    slug: 'test-perfume',
    name: 'Test Perfume',
    brandId: 'dior',
    brand: brandsById.dior,
    image: '/x.webp',
    gender: 'unisex',
    concentration: 'Eau de Parfum',
    family: 'Woody',
    description: 'Test',
    notes: { top: ['Bergamot'], heart: ['Rose'], base: ['Cedar'] },
    sizes: [
      { ml: 50, price: 100 },
      { ml: 100, price: 160 },
    ],
    rating: 4.5,
    reviewCount: 10,
    isNew: false,
    ...overrides,
  }
}
