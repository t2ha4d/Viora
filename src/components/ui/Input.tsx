import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  icon?: ReactNode
  ref?: Ref<HTMLInputElement>
}

export function Input({ label, error, icon, className, id, ref, ...props }: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`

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
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-12 w-full rounded-full border bg-white px-5 text-base text-night-900 placeholder:text-neutral-500',
            'transition-colors focus-visible:outline-2 focus-visible:outline-offset-1',
            icon ? 'pr-12' : false,
            error ? 'border-red-700' : 'border-gold-700/60 hover:border-gold-700',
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
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
