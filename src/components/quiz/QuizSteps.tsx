import { ArrowLeft, Check } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ProductImage } from '@/components/product/ProductImage'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { hasWhiteBackground } from '@/lib/productImage'
import { AUDIENCES, BUDGETS, FEELINGS, recommend, type QuizAnswers } from '@/lib/scentQuiz'
import type { Product } from '@/types'

const questions: {
  key: keyof QuizAnswers
  title: string
  options: { value: string; label: string; hint?: string }[]
}[] = [
  { key: 'audience', title: 'Who is the perfume for?', options: AUDIENCES },
  { key: 'family', title: 'Which feeling are you after?', options: FEELINGS },
  { key: 'budget', title: 'What is your budget?', options: BUDGETS },
]

/** Three questions, one at a time, then three suggestions with the reason for each. */
export function QuizSteps({ products }: { products: Product[] }) {
  const [step, setStep] = useState(0)
  const [forward, setForward] = useState(true)
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({})
  const panel = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  const question = questions[step]
  const chosen = question ? answers[question.key] : undefined

  // After moving, put focus where the keyboard can carry straight on.
  useEffect(() => {
    if (!moved.current) return
    const target =
      panel.current?.querySelector<HTMLElement>('input:checked') ??
      panel.current?.querySelector<HTMLElement>('input, h3')
    target?.focus()
  }, [step])

  const go = (next: number) => {
    moved.current = true
    setForward(next > step)
    setStep(next)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (chosen) go(step + 1)
  }

  return (
    <div ref={panel} key={step} className={forward ? 'quiz-forward' : 'quiz-back'}>
      {question ? (
        <form onSubmit={submit}>
          <p className="text-sm text-gold-300">
            Question {step + 1} of {questions.length}
          </p>
          <fieldset>
            <legend className="mb-5 mt-1 font-display text-3xl text-white">{question.title}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {question.options.map((option) => (
                <label key={option.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name={question.key}
                    value={option.value}
                    checked={chosen === option.value}
                    onChange={() => setAnswers({ ...answers, [question.key]: option.value })}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-white/25 px-5 py-3 transition-colors hover:border-gold-300 peer-checked:border-gold-500 peer-checked:bg-gold-500 peer-checked:text-night-900 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-300 peer-checked:[&_svg]:visible">
                    <span>
                      <span className="block font-semibold">{option.label}</span>
                      {option.hint && <span className="block text-sm">{option.hint}</span>}
                    </span>
                    <Check size={18} aria-hidden="true" className="invisible shrink-0" />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => go(step - 1)}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-gold-300 hover:bg-white/10',
                step === 0 && 'invisible',
              )}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back
            </button>
            <Button type="submit" disabled={!chosen}>
              {step === questions.length - 1 ? 'Show my scents' : 'Next'}
            </Button>
          </div>
        </form>
      ) : (
        <div>
          <h3 tabIndex={-1} className="text-3xl text-white">
            Your three scents
          </h3>
          <ul className="mt-5 grid gap-3">
            {recommend(products, answers as QuizAnswers).map(({ product, reasons }) => (
              <li key={product.id}>
                <Link
                  to={`/product/${product.slug}`}
                  className="group flex gap-4 rounded-2xl border border-white/20 p-4 transition-colors hover:border-gold-500 hover:bg-white/5"
                >
                  <span className="grid size-24 shrink-0 place-items-center rounded-xl bg-ivory">
                    <ProductImage
                      product={product}
                      sizes="96px"
                      className={cn(
                        'size-22 object-contain',
                        hasWhiteBackground(product.slug) && 'mix-blend-multiply',
                      )}
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-gold-300">{product.brand.name}</span>
                    <span className="block font-semibold text-white group-hover:underline">
                      {product.name}
                    </span>
                    {reasons.map((reason) => (
                      <span key={reason} className="mt-0.5 block text-sm text-gold-100">
                        {reason}
                      </span>
                    ))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap justify-between gap-3">
            <button
              type="button"
              onClick={() => go(step - 1)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm text-gold-300 hover:bg-white/10"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back
            </button>
            <Button
              variant="outline-light"
              onClick={() => {
                setAnswers({})
                go(0)
              }}
            >
              Start again
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
