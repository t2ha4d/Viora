import { useId, useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { promoQuery } from '@/hooks/usePromo'
import { ApiError, type Promo } from '@/services'
import { useCartStore } from '@/store/cartStore'

const linkStyle = 'min-h-11 text-sm font-semibold text-gold-800 underline underline-offset-4'

/** "Have a promo code?" in the order summary: a field, or the code that is in use. */
export function PromoCode({ applied }: { applied?: Promo }) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const queryClient = useQueryClient()
  const setPromoCode = useCartStore((s) => s.setPromoCode)
  const formId = useId()

  const apply = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      const promo = await queryClient.fetchQuery(promoQuery(code.trim().toUpperCase()))
      setPromoCode(promo.code)
      setCode('')
      setOpen(false)
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-4">
      {/* Stays in the page, so screen readers hear the change. */}
      <p role="status" className="sr-only">
        {applied && `Promo code ${applied.code} applied, ${applied.percent}% off.`}
      </p>
      {applied ? (
        <div className="flex items-center justify-between gap-3 text-sm">
          <p>
            <span className="font-semibold">{applied.code}</span> applied, {applied.percent}% off
          </p>
          <button type="button" className={linkStyle} onClick={() => setPromoCode(undefined)}>
            Remove<span className="sr-only"> promo code</span>
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            className={linkStyle}
            aria-expanded={open}
            aria-controls={formId}
            onClick={() => setOpen((v) => !v)}
          >
            Have a promo code?
          </button>
          <form
            id={formId}
            noValidate
            hidden={!open}
            onSubmit={(e) => void apply(e)}
            className="animate-fade-in"
          >
            <div className="flex items-start gap-2">
              <Input
                label="Promo code"
                className="min-w-0 flex-1"
                value={code}
                error={error}
                hint="Demo code: VIORA10"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={30}
                onChange={(e) => {
                  setCode(e.target.value)
                  setError(undefined)
                }}
              />
              {/* Pushed down by the label's height, to line up with the field. */}
              <Button type="submit" variant="outline" className="mt-7 h-12" disabled={busy}>
                Apply
              </Button>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
