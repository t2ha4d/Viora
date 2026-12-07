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

/** A product as the app consumes it: brand and image URL are resolved by the service layer. */
export interface Product {
  id: string
  /** URL-safe identifier used in /product/:slug and as the image file name. */
  slug: string
  name: string
  brandId: string
  brand: Brand
  /** Image URL (a bundled asset today, a CDN URL once there is an API). */
  image: string
  /** Optional `srcset` for responsive widths of `image`. */
  imageSrcSet?: string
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

/** A signature ingredient and the perfumes whose notes include it. */
export interface Ingredient {
  id: string
  name: string
  description: string
  /** Optional photo URL; the UI draws a backdrop of its own without one. */
  image?: string
  imageSrcSet?: string
  products: Product[]
}

export interface CartItem {
  productId: string
  ml: number
  quantity: number
}
