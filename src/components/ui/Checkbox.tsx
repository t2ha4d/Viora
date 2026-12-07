import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  error?: string
  ref?: Ref<HTMLInputElement>
}

export function Checkbox({ label, error, id, ref, ...props }: CheckboxProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`

  return (
    <div>
      <label htmlFor={inputId} className="flex cursor-pointer items-start gap-3 text-sm">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="control mt-0.5"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-sm text-red-700 in-[.on-dark]:text-red-300"
        >
          {error}
        </p>
      )}
    </div>
  )
}
