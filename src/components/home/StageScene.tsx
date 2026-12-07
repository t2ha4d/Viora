import { cn } from '@/lib/cn'
import type { STAGES } from './featured'

// Picks up the optional photos produced by `npm run images`.
const photos = import.meta.glob<string>('../../assets/home/story-*.webp', {
  eager: true,
  import: 'default',
})

const gradients = {
  floral:
    'bg-[radial-gradient(120%_80%_at_20%_0%,#fff_0%,var(--color-gold-100)_35%,var(--color-gold-300)_100%)]',
  woody:
    'bg-[radial-gradient(120%_90%_at_80%_10%,var(--color-gold-100)_0%,var(--color-gold-500)_45%,var(--color-gold-700)_100%)]',
  oriental:
    'bg-[radial-gradient(90%_70%_at_50%_45%,rgb(215_184_112/0.45)_0%,var(--color-night-800)_55%,var(--color-night-900)_100%)]',
}

interface StageSceneProps {
  stage: (typeof STAGES)[number]['id']
  className?: string
}

/** The backdrop of one stage: a photo when provided, otherwise a brand-coloured gradient. */
export function StageScene({ stage, className }: StageSceneProps) {
  const photo = photos[`../../assets/home/story-${stage}.webp`]
  return (
    <div aria-hidden="true" className={cn(gradients[stage], className)}>
      {photo && <img src={photo} alt="" loading="lazy" className="size-full object-cover" />}
    </div>
  )
}
