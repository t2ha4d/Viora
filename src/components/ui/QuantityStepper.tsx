import { Minus, Plus } from 'lucide-react'
import { MAX_QUANTITY } from '@/lib/cart'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  /** Names the product for assistive tech, e.g. "Sauvage Elixir". */
  label: string
  min?: number
  max?: number
}

const btn =
  'grid size-11 place-items-center rounded-full transition-colors hover:bg-gold-100 disabled:pointer-events-none disabled:opacity-40'

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
  max = MAX_QUANTITY,
}: QuantityStepperProps) {
  return (
    <div
      role="group"
      aria-label={`Quantity of ${label}`}
      className="inline-flex items-center rounded-full border border-gold-700/50 bg-white"
    >
      <button
        type="button"
        className={btn}
        aria-label="Decrease quantity"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <span aria-live="polite" className="w-8 text-center font-semibold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        className={btn}
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
