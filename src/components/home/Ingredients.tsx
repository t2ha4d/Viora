import { useMotionValueEvent, useScroll } from 'motion/react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Reveal } from '@/components/motion/Reveal'
import { Container } from '@/components/ui/Container'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { useIngredients } from '@/hooks/useCatalog'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'
import type { Ingredient, Product } from '@/types'
import { CINEMATIC_QUERY } from './featured'
import { IngredientArt } from './IngredientArt'

/** Scroll length per ingredient, as a share of the screen height. */
const STEP = 60

function FoundIn({ products }: { products: Product[] }) {
  return (
    <div className="mt-5">
      <p className="text-sm text-gold-300">Found in</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {products.map((p) => (
          <li key={p.id}>
            <Link
              to={`/product/${p.slug}`}
              className="inline-block rounded-full border border-gold-500/50 bg-night-900/60 px-4 py-1.5 text-sm text-gold-100 transition-colors hover:bg-gold-500 hover:text-night-900"
            >
              {p.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Pinned: scrolling moves from one ingredient to the next, with a slow zoom on each. */
function PinnedIngredients({ ingredients }: { ingredients: Ingredient[] }) {
  const ref = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    const next = Math.floor(progress * ingredients.length)
    setStep(Math.min(ingredients.length - 1, Math.max(0, next)))
  })

  const goTo = (index: number) => {
    const section = ref.current
    if (!section) return
    const top = section.getBoundingClientRect().top + window.scrollY
    const range = section.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + (range * (index + 0.5)) / ingredients.length, behavior: 'smooth' })
  }

  return (
    <section
      ref={ref}
      aria-labelledby="ingredients-title"
      style={{ height: `${100 + STEP * (ingredients.length - 1)}svh` }}
    >
      <div
        data-ingredient={ingredients[step].id}
        className="on-dark sticky top-0 h-svh overflow-hidden bg-night-900 text-ivory"
      >
        {ingredients.map((ingredient, i) => (
          <div
            key={ingredient.id}
            // The next photo fades in over the last one. Opacity and scale only, which the browser
            // can animate without repainting a full screen on every frame.
            className={cn(
              'absolute inset-0 transition-[opacity,scale] duration-(--motion-slow)',
              i <= step ? 'scale-100 opacity-100' : 'scale-105 opacity-0',
              // Anything buried two layers down is not drawn at all.
              i < step - 1 && 'invisible',
            )}
          >
            <IngredientArt
              ingredient={ingredient}
              sizes="100vw"
              className={cn(
                'size-full transition-transform duration-[6s] ease-out',
                i === step ? 'scale-110' : 'scale-100',
              )}
            />
          </div>
        ))}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-r from-night-900/90 via-night-900/55 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-52 bg-linear-to-b from-night-900 to-transparent"
        />

        <Container className="relative flex h-full flex-col justify-center pt-(--header-h)">
          <h2 id="ingredients-title" className="text-3xl text-gold-500">
            Signature ingredients
          </h2>

          <div className="mt-6 grid max-w-xl">
            {ingredients.map((ingredient, i) => (
              <div
                key={ingredient.id}
                // Only the visible ingredient's links can be reached; the list below moves between them.
                inert={i !== step}
                className={cn(
                  'col-start-1 row-start-1 transition duration-(--motion-base)',
                  i === step ? 'opacity-100 delay-200' : 'translate-y-6 opacity-0',
                )}
              >
                <h3 className="text-[clamp(3.5rem,8vw,7rem)] leading-none">{ingredient.name}</h3>
                <p className="mt-4 max-w-md text-lg text-gold-100">{ingredient.description}</p>
                <FoundIn products={ingredient.products} />
              </div>
            ))}
          </div>

          <ul aria-label="Choose an ingredient" className="mt-10 flex flex-wrap gap-6">
            {ingredients.map((ingredient, i) => (
              <li key={ingredient.id}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === step ? 'step' : undefined}
                  className={cn(
                    'min-h-11 border-t-2 pt-2 text-sm transition-colors',
                    i === step
                      ? 'border-gold-500 text-white'
                      : 'border-white/25 text-gold-300 hover:border-gold-300',
                  )}
                >
                  {ingredient.name}
                </button>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </section>
  )
}

/** Phones, short screens and reduced motion: one card after another. */
function StackedIngredients({ ingredients }: { ingredients: Ingredient[] }) {
  return (
    <section aria-labelledby="ingredients-title" className="on-dark bg-night-900 py-16 text-ivory">
      <Container>
        <h2 id="ingredients-title" className="mb-8 text-center text-4xl text-gold-500">
          Signature ingredients
        </h2>
        <ul className="mx-auto grid max-w-xl gap-5">
          {ingredients.map((ingredient) => (
            <li key={ingredient.id}>
              <Reveal className="overflow-hidden rounded-3xl border border-gold-500/30 bg-night-800">
                <IngredientArt
                  ingredient={ingredient}
                  sizes="(min-width: 640px) 576px, 100vw"
                  className="aspect-16/9"
                />
                <div className="p-6">
                  <h3 className="text-4xl">{ingredient.name}</h3>
                  <p className="mt-2 text-gold-100">{ingredient.description}</p>
                  <FoundIn products={ingredient.products} />
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

export function Ingredients() {
  const cinematic = useMediaQuery(CINEMATIC_QUERY)
  const { data, isError, refetch } = useIngredients()

  if (isError) {
    return (
      <Container className="py-16">
        <ErrorMessage onRetry={() => void refetch()} />
      </Container>
    )
  }
  if (!data) return null
  return cinematic ? (
    <PinnedIngredients ingredients={data} />
  ) : (
    <StackedIngredients ingredients={data} />
  )
}
