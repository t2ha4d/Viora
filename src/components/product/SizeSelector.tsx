import { formatPrice } from '@/lib/format'
import type { SizeOption } from '@/types'

interface SizeSelectorProps {
  sizes: SizeOption[]
  value: number
  onChange: (ml: number) => void
}

export function SizeSelector({ sizes, value, onChange }: SizeSelectorProps) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">Size</legend>
      <div className="flex flex-wrap gap-3">
        {sizes.map((s) => (
          <label key={s.ml} className="cursor-pointer">
            <input
              type="radio"
              name="size"
              value={s.ml}
              checked={s.ml === value}
              onChange={() => onChange(s.ml)}
              className="peer sr-only"
            />
            <span className="block min-w-24 rounded-xl border border-gold-700/50 bg-white px-4 py-2.5 text-center transition-colors hover:border-gold-700 peer-checked:border-night-900 peer-checked:bg-night-900 peer-checked:text-gold-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-700">
              <span className="block font-semibold">{s.ml} ml</span>
              <span className="block text-sm opacity-80">{formatPrice(s.price)}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
