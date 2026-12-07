import type { Product } from '@/types'

type Named = Pick<Product, 'name' | 'concentration'> & { brand: Pick<Product['brand'], 'name'> }

/** Whether `phrase` already appears in `text` as whole words. */
const mentions = (text: string, phrase: string) =>
  ` ${text.toLowerCase()} `.includes(` ${phrase.toLowerCase()} `)

/** Brand and name, without saying the brand twice ("Burberry Gold", "Bleu de Chanel"). */
export const brandedName = ({ name, brand }: Named) =>
  mentions(name, brand.name) ? name : `${brand.name} ${name}`

/** The full name with its concentration, unless the name says it ("Sauvage Elixir"). */
export const productTitle = (product: Named) =>
  mentions(product.name, product.concentration)
    ? brandedName(product)
    : `${brandedName(product)} ${product.concentration}`
