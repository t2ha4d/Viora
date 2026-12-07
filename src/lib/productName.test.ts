import { describe, expect, it } from 'vitest'
import { brands } from '@/data/brands'
import { catalog } from '@/data/products'
import { productTitle } from './productName'

const titled = catalog.map((p) => ({
  ...p,
  title: productTitle({ ...p, brand: brands.find((b) => b.id === p.brandId)! }),
}))
const titleOf = (slug: string) => titled.find((p) => p.slug === slug)?.title

describe('productTitle', () => {
  it('does not repeat a brand or concentration already in the name', () => {
    expect(titleOf('dior-sauvage-elixir')).toBe('Dior Sauvage Elixir')
    expect(titleOf('jpg-la-belle-le-parfum')).toBe('Jean Paul Gaultier La Belle Le Parfum')
    expect(titleOf('burberry-gold-edp')).toBe('Burberry Gold Eau de Parfum')
    expect(titleOf('chanel-bleu-de-chanel-parfum')).toBe('Bleu de Chanel Parfum')
  })

  it('keeps brand and concentration when the name has neither', () => {
    expect(titleOf('dior-jadore-edp')).toBe('Dior J’adore Eau de Parfum')
  })

  it('repeats no word anywhere in the catalogue', () => {
    for (const { title } of titled) {
      const words = title
        .toLowerCase()
        .split(' ')
        .filter((w) => w !== 'de')
      expect(new Set(words).size, title).toBe(words.length)
    }
  })
})
