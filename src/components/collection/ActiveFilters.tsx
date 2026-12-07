import { X } from 'lucide-react'
import { formatPrice } from '@/lib/format'
import type { CatalogFilters } from '@/lib/catalog'
import type { Brand } from '@/types'

interface Chip {
  key: string
  label: string
  patch: Partial<CatalogFilters>
}

export function ActiveFilters({
  brands,
  filters,
  onChange,
  onReset,
}: {
  brands: Brand[]
  filters: CatalogFilters
  onChange: (patch: Partial<CatalogFilters>) => void
  onReset: () => void
}) {
  const chips: Chip[] = [
    ...(filters.q.trim() ? [{ key: 'q', label: `“${filters.q.trim()}”`, patch: { q: '' } }] : []),
    ...(filters.gender
      ? [
          {
            key: 'gender',
            label:
              filters.gender === 'men' ? 'Men' : filters.gender === 'women' ? 'Women' : 'Unisex',
            patch: { gender: null },
          },
        ]
      : []),
    ...(filters.family ? [{ key: 'family', label: filters.family, patch: { family: null } }] : []),
    ...filters.brands.map((id) => ({
      key: `brand-${id}`,
      label: brands.find((b) => b.id === id)?.name ?? id,
      patch: { brands: filters.brands.filter((b) => b !== id) },
    })),
    ...(filters.maxPrice !== null
      ? [{ key: 'max', label: `Up to ${formatPrice(filters.maxPrice)}`, patch: { maxPrice: null } }]
      : []),
  ]

  if (!chips.length) return null

  return (
    <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <li key={c.key}>
          <button
            type="button"
            onClick={() => onChange(c.patch)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 py-1.5 pl-3 pr-2 text-sm font-medium text-gold-900 transition-colors hover:bg-gold-300"
          >
            {c.label}
            <X size={14} aria-hidden="true" />
            <span className="sr-only">Remove filter</span>
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={onReset}
          className="px-2 py-1.5 text-sm font-semibold text-gold-800 underline-offset-4 hover:underline"
        >
          Clear all
        </button>
      </li>
    </ul>
  )
}
