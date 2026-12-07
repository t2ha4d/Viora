import type { Brand } from '@/types'

export const brands = [
  {
    id: 'dior',
    name: 'Dior',
    country: 'France',
    founded: 1946,
    tagline: 'Couture elegance bottled, from the radiant J’adore to the wild Sauvage.',
  },
  {
    id: 'chanel',
    name: 'Chanel',
    country: 'France',
    founded: 1910,
    tagline: 'Timeless Parisian refinement and some of the most recognisable scents ever made.',
  },
  {
    id: 'givenchy',
    name: 'Givenchy',
    country: 'France',
    founded: 1952,
    tagline: 'Bold, modern femininity with a couture edge.',
  },
  {
    id: 'ysl',
    name: 'Yves Saint Laurent',
    country: 'France',
    founded: 1961,
    tagline: 'Freedom and daring glamour in every spray.',
  },
  {
    id: 'hugo-boss',
    name: 'Hugo Boss',
    country: 'Germany',
    founded: 1924,
    tagline: 'Confident, contemporary fragrances for the modern man.',
  },
  {
    id: 'burberry',
    name: 'Burberry',
    country: 'United Kingdom',
    founded: 1856,
    tagline: 'British heritage translated into soft, luminous scents.',
  },
  {
    id: 'gucci',
    name: 'Gucci',
    country: 'Italy',
    founded: 1921,
    tagline: 'Italian opulence with an unexpected, playful twist.',
  },
  {
    id: 'jean-paul-gaultier',
    name: 'Jean Paul Gaultier',
    country: 'France',
    founded: 1976,
    tagline: 'Irreverent, sensual and instantly recognisable bottles.',
  },
] as const satisfies readonly Brand[]

export type BrandId = (typeof brands)[number]['id']

export const brandsById: Record<string, Brand> = Object.fromEntries(brands.map((b) => [b.id, b]))
