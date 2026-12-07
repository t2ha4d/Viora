import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useState, type InputHTMLAttributes, type Ref } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { preferencesSchema, type PreferencesValues } from '@/lib/validation'
import { ApiError, preferencesService } from '@/services'

const audiences = [
  { value: 'women', label: 'For her' },
  { value: 'men', label: 'For him' },
  { value: 'unisex', label: 'Unisex' },
] as const

const families = ['Floral', 'Oriental', 'Woody', 'Aromatic', 'Fruity'] as const

function Field({
  label,
  error,
  ref,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  ref?: Ref<HTMLInputElement>
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-gold-100">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          'h-12 w-full rounded-2xl border bg-night-900/40 px-4 text-base text-white transition-colors',
          error ? 'border-red-300' : 'border-white/30 hover:border-gold-300',
        )}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  )
}

const chip =
  'inline-block cursor-pointer rounded-full border border-white/30 px-4 py-2 text-sm text-gold-100 transition-colors hover:border-gold-300 peer-checked:border-gold-500 peer-checked:bg-gold-500 peer-checked:text-night-900 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-300'

/** "Find your scent" form. Front end only: validated here, then handed to the service layer. */
export function ScentForm() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PreferencesValues>({
    resolver: zodResolver(preferencesSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '' },
  })

  const onSubmit = async (values: PreferencesValues) => {
    try {
      await preferencesService.submit(values)
      setSentTo(values.name)
      reset()
    } catch (error) {
      setError('root', {
        message:
          error instanceof ApiError ? error.message : 'Something went wrong. Please try again.',
      })
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      onChange={() => setSentTo(null)}
      noValidate
      aria-label="Scent preferences"
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Your name"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
        <Field
          label="Your email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
      </div>

      {(
        [
          { name: 'audience', legend: 'Shopping for', options: audiences },
          {
            name: 'family',
            legend: 'Favourite scent family',
            options: families.map((f) => ({ value: f, label: f })),
          },
        ] as const
      ).map((group) => (
        <fieldset key={group.name}>
          <legend className="mb-3 font-display text-xl text-white">{group.legend}</legend>
          <div className="flex flex-wrap gap-2">
            {group.options.map((option) => (
              <label key={option.value}>
                <input
                  type="radio"
                  value={option.value}
                  className="peer sr-only"
                  {...register(group.name)}
                />
                <span className={chip}>{option.label}</span>
              </label>
            ))}
          </div>
          {errors[group.name] && (
            <p role="alert" className="mt-2 text-sm text-red-300">
              {errors[group.name]?.message}
            </p>
          )}
        </fieldset>
      ))}

      {errors.root && (
        <p role="alert" className="text-sm text-red-300">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send my preferences'}
      </Button>
      <p role="status" className="text-center text-sm text-gold-100">
        {sentTo
          ? `Thank you, ${sentTo}. This is a demo, so nothing was sent or saved.`
          : 'Demo form: nothing is sent or saved.'}
      </p>
    </form>
  )
}
