import { Star } from 'lucide-react'

export function Rating({
  value,
  count,
  showValue = true,
}: {
  value: number
  count?: number
  showValue?: boolean
}) {
  return (
    <div className="flex items-center gap-1.5 text-sm text-neutral-700">
      <span className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={14}
            className={n <= Math.round(value) ? 'fill-gold-500 text-gold-500' : 'text-gold-300'}
          />
        ))}
      </span>
      <span className="sr-only">Rated {value.toFixed(1)} out of 5</span>
      {showValue && <span aria-hidden="true">{value.toFixed(1)}</span>}
      {count !== undefined && <span aria-hidden="true">({count})</span>}
    </div>
  )
}
