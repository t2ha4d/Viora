export type Gender = 'men' | 'women' | 'unisex'

export type Concentration = 'Eau de Toilette' | 'Eau de Parfum' | 'Parfum' | 'Elixir'

export type ScentFamily = 'Floral' | 'Woody' | 'Oriental' | 'Fresh' | 'Fruity' | 'Aromatic'

export interface Brand {
  id: string
  name: string
  country: string
  founded: number
  /** One-line brand blurb shown on the Brands page. */
  tagline: string
}

export interface SizeOption {
  /** Bottle volume in millilitres. */
  ml: number
  /** Price in USD. */
  price: number
}

export interface FragranceNotes {
  top: string[]
  heart: string[]
  base: string[]
}

export interface Product {
  id: string
  /** URL-safe identifier used in /product/:slug and as the image file name. */
  slug: string
  name: string
  brandId: string
  gender: Gender
  concentration: Concentration
  family: ScentFamily
  description: string
  notes: FragranceNotes
  /** Ordered smallest to largest. */
  sizes: SizeOption[]
  rating: number
  reviewCount: number
  /** Marks products shown in "New Arrivals". */
  isNew: boolean
}

export interface CartItem {
  productId: string
  ml: number
  quantity: number
}
