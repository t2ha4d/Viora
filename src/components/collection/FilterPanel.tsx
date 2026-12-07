import type { CSSProperties } from 'react'
import { SCENT_FAMILIES, startingPrice, type CatalogFilters } from '@/lib/catalog'
import { formatPrice } from '@/lib/format'
import type { Brand, Gender, Product } from '@/types'

const genderOptions: { value: Gender | null; label: string }[] = [
  { value: null, label: 'All' },
  { value: 'women', label: 'Women' },
  { value: 'men', label: 'Men' },
]

const legend = 'mb-3 font-accent text-lg text-gold-900'
// Rows look like the options of the drop-down list: rounded, and tinted when chosen.
const choice =
  '-mx-2 flex min-h-10 cursor-pointer items-center gap-3 rounded-2xl px-2 text-sm transition-colors hover:bg-gold-100/60 has-checked:bg-gold-100 has-checked:font-semibold'

interface FilterPanelProps {
  /** The whole catalogue (unfiltered), used for brand counts and the price range. */
  products: Product[]
  brands: Brand[]
  filters: CatalogFilters
  onChange: (patch: Partial<CatalogFilters>) => void
}

export function FilterPanel({ products, brands, filters, onChange }: FilterPanelProps) {
  const prices = products.map(startingPrice)
  const MIN_PRICE = prices.length ? Math.floor(Math.min(...prices) / 10) * 10 : 0
  const MAX_PRICE = prices.length ? Math.ceil(Math.max(...prices) / 10) * 10 : 100

  const toggleBrand = (id: string) =>
    onChange({
      brands: filters.brands.includes(id)
        ? filters.brands.filter((b) => b !== id)
        : [...filters.brands, id],
    })

  const maxPrice = filters.maxPrice ?? MAX_PRICE
  const fill = ((maxPrice - MIN_PRICE) / (MAX_PRICE - MIN_PRICE || 1)) * 100

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className={legend}>Gender</legend>
        {genderOptions.map((o) => (
          <label key={o.label} className={choice}>
            <input
              type="radio"
              name="gender"
              className="control"
              checked={filters.gender === o.value}
              onChange={() => onChange({ gender: o.value })}
            />
            {o.label}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend className={legend}>Scent family</legend>
        {[null, ...SCENT_FAMILIES].map((family) => {
          const count = products.filter((p) => p.family === family).length
          // Families without any perfume are left out.
          if (family && !count) return null
          return (
            <label key={family ?? 'all'} className={choice}>
              <input
                type="radio"
                name="family"
                className="control"
                checked={filters.family === family}
                onChange={() => onChange({ family })}
              />
              <span className="flex-1">{family ?? 'All'}</span>
              {family && <span className="text-neutral-600">{count}</span>}
            </label>
          )
        })}
      </fieldset>

      <fieldset>
        <legend className={legend}>Brand</legend>
        {brands.map((b) => {
          const count = products.filter((p) => p.brandId === b.id).length
          return (
            <label key={b.id} className={choice}>
              <input
                type="checkbox"
                className="control"
                checked={filters.brands.includes(b.id)}
                onChange={() => toggleBrand(b.id)}
              />
              <span className="flex-1">{b.name}</span>
              <span className="text-neutral-600">{count}</span>
            </label>
          )
        })}
      </fieldset>

      <div>
        <label htmlFor="max-price" className={`${legend} block`}>
          Starting price
        </label>
        <input
          id="max-price"
          type="range"
          min={MIN_PRICE}
          max={MAX_PRICE}
          step={5}
          value={maxPrice}
          onChange={(e) => {
            const v = Number(e.target.value)
            onChange({ maxPrice: v >= MAX_PRICE ? null : v })
          }}
          aria-valuetext={`Up to ${formatPrice(maxPrice)}`}
          className="range"
          style={{ '--fill': `${Math.min(Math.max(fill, 0), 100)}%` } as CSSProperties}
        />
        <p className="mt-1 text-sm text-neutral-700">
          {filters.maxPrice === null ? 'Any price' : `Up to ${formatPrice(maxPrice)}`}
        </p>
      </div>
    </div>
  )
}
