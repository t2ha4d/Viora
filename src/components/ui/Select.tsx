import {
  Field,
  Label,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from '@headlessui/react'
import { Check, ChevronDown } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { cn } from '@/lib/cn'

interface SelectProps<T extends string> {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
  className?: string
}

// Headless UI opens on Space and the arrows but not on Enter, which people also expect.
function openOnEnter(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.key !== 'Enter') return
  event.preventDefault()
  event.currentTarget.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
  )
}

/**
 * The site's drop-down list. Headless UI provides the listbox behaviour (arrow keys, typing to
 * jump, Escape, focus return, screen reader roles) and the open and close transitions.
 */
export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SelectProps<T>) {
  return (
    <Field className={cn('flex items-center gap-3', className)}>
      <Label className="shrink-0 text-sm font-medium">{label}</Label>
      <Listbox value={value} onChange={onChange}>
        <ListboxButton
          onKeyDown={openOnEnter}
          className="group flex h-12 min-w-52 flex-1 cursor-pointer items-center justify-between gap-3 rounded-full border border-gold-700/60 bg-white pl-5 pr-4 text-left transition-[border-color,box-shadow] hover:border-gold-700 data-open:border-gold-700 data-open:shadow-md data-open:shadow-night-900/10"
        >
          {options.find((option) => option.value === value)?.label}
          <ChevronDown
            size={18}
            aria-hidden="true"
            className="shrink-0 text-gold-800 transition-transform group-data-open:rotate-180"
          />
        </ListboxButton>
        <ListboxOptions
          anchor={{ to: 'bottom end', gap: 8, padding: 12 }}
          modal={false}
          transition
          className="z-50 w-(--button-width) origin-top rounded-3xl border border-gold-300/70 bg-white p-1.5 shadow-xl shadow-night-900/15 outline-none transition data-closed:-translate-y-1 data-closed:scale-95 data-closed:opacity-0"
        >
          {options.map((option) => (
            <ListboxOption
              key={option.value}
              value={option.value}
              className="group flex min-h-11 cursor-pointer select-none items-center justify-between gap-3 rounded-2xl px-4 text-sm data-focus:bg-gold-100 data-focus:ring-1 data-focus:ring-inset data-focus:ring-gold-700 data-selected:font-semibold"
            >
              {option.label}
              <Check
                size={16}
                aria-hidden="true"
                className="invisible shrink-0 text-gold-800 group-data-selected:visible"
              />
            </ListboxOption>
          ))}
        </ListboxOptions>
      </Listbox>
    </Field>
  )
}
