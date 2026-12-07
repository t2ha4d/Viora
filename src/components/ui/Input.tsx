import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  /** Helper text shown under the field until there is an error. */
  hint?: string
  /** Decorative icon on the right. */
  icon?: ReactNode
  /** Interactive control on the right, e.g. a show/hide password button. */
  endAdornment?: ReactNode
  /** Extra classes for the field itself (`className` goes to the wrapper). */
  inputClassName?: string
  ref?: Ref<HTMLInputElement>
}

export function Input({
  label,
  error,
  hint,
  icon,
  endAdornment,
  className,
  inputClassName,
  id,
  ref,
  ...props
}: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const describedBy = error ? errorId : hint ? hintId : undefined

  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-12 w-full rounded-full border bg-white px-5 text-base text-night-900 placeholder:text-neutral-500',
            'transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
            icon || endAdornment ? 'pr-12' : false,
            error
              ? 'border-red-700 in-[.on-dark]:border-red-400'
              : 'border-gold-700/60 hover:border-gold-700',
            inputClassName,
          )}
          {...props}
        />
        {icon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-gold-800"
          >
            {icon}
          </span>
        )}
        {endAdornment && (
          <span className="absolute inset-y-0 right-1 grid place-items-center">{endAdornment}</span>
        )}
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-sm text-red-700 in-[.on-dark]:text-red-300"
        >
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="mt-1.5 text-sm text-neutral-600 in-[.on-dark]:text-gold-100">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
