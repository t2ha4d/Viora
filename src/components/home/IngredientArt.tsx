import { cn } from '@/lib/cn'
import type { Ingredient } from '@/types'

/** Temporary backdrops, one palette per ingredient, until real photos are provided. */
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

export function IngredientArt({
  ingredient,
  sizes,
  className,
}: {
  ingredient: Ingredient
  sizes: string
  className?: string
}) {
  return (
    <div aria-hidden="true" className={cn('overflow-hidden', palettes[ingredient.id], className)}>
      {ingredient.image && (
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
    </div>
  )
}
