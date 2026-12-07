import { useRef } from 'react'
import { useNearViewport } from '@/hooks/useNearViewport'
import { cn } from '@/lib/cn'
import type { Ingredient } from '@/types'

/** Colours behind each photo, also used on their own if a photo is missing. */
const palettes: Record<string, string> = {
  saffron:
    'bg-[radial-gradient(60%_70%_at_72%_42%,#c4571c_0%,#5e1d10_45%,var(--color-night-900)_100%)]',
  rose: 'bg-[radial-gradient(60%_70%_at_72%_42%,#b4466a_0%,#4a1630_48%,var(--color-night-900)_100%)]',
  vanilla:
    'bg-[radial-gradient(60%_70%_at_72%_42%,#d9b478_0%,#5c3d20_46%,var(--color-night-900)_100%)]',
  sandalwood:
    'bg-[radial-gradient(60%_70%_at_72%_42%,#a8794a_0%,#43291a_48%,var(--color-night-900)_100%)]',
  leather:
    'bg-[radial-gradient(60%_70%_at_72%_42%,#7a4630_0%,#2b1712_50%,var(--color-night-900)_100%)]',
}

// The brighter the photo, the more it is darkened, so the five sit together and the text stays
// clear. Saffron and vanilla are the light ones; leather is in between.
const light = 'bg-[linear-gradient(180deg,rgb(4_9_30/0.62),rgb(4_9_30/0.48)_45%,rgb(4_9_30/0.8))]'
const shades: Record<string, string> = {
  saffron: light,
  vanilla: light,
  leather: 'bg-[linear-gradient(180deg,rgb(4_9_30/0.45),rgb(4_9_30/0.3)_45%,rgb(4_9_30/0.65))]',
}

export function IngredientArt({
  ingredient,
  sizes,
  className,
}: {
  ingredient: Ingredient
  sizes: string
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useNearViewport(ref)

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn('relative overflow-hidden', palettes[ingredient.id], className)}
    >
      {near && ingredient.image && (
        <img
          src={ingredient.image}
          srcSet={ingredient.imageSrcSet}
          sizes={sizes}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-[70%_50%]"
        />
      )}
      {ingredient.image && <div className={cn('absolute inset-0', shades[ingredient.id])} />}
    </div>
  )
}
