import { cn } from '@/lib/cn'
import { HeroBottle3D } from './bottle3d/HeroBottle3D'
import { STAGES } from './featured'

const base = 'w-auto drop-shadow-[0_24px_30px_rgb(0_0_0/0.35)]'

/** Temporary: `?bottle=3d` previews the 3D bottle in the hero while it awaits approval. */
const preview3D = () => new URLSearchParams(window.location.search).get('bottle') === '3d'

export function BottleImage({
  stage = 0,
  hero = false,
  className,
}: {
  stage?: number
  /** Marks the bottle the opening spray comes from. */
  hero?: boolean
  className?: string
}) {
  if (hero && preview3D()) return <HeroBottle3D className={className} />
  return (
    <img
      data-hero-bottle={hero || undefined}
      src={STAGES[stage].image}
      alt={STAGES[stage].imageAlt}
      fetchPriority={stage === 0 ? 'high' : 'low'}
      decoding="async"
      className={cn(base, className)}
    />
  )
}

/**
 * The bottle on the pinned stage. All three are stacked; changing stage turns the old one
 * edge-on, then the new one turns to face us, so it reads as one spin that swaps the bottle.
 */
export function FlipBottle({ stage, className }: { stage: number; className?: string }) {
  return (
    <div className="grid place-items-center [perspective:1000px]">
      {STAGES.map((s, i) =>
        i === 0 && preview3D() ? (
          <div
            key={s.id}
            data-side={stage === 0 ? 'front' : 'turned-away'}
            className="flip-bottle col-start-1 row-start-1"
          >
            <HeroBottle3D className={className} />
          </div>
        ) : (
          <img
            key={s.id}
            data-hero-bottle={i === 0 || undefined}
            src={s.image}
            alt={i === stage ? s.imageAlt : ''}
            fetchPriority={i === 0 ? 'high' : 'low'}
            decoding="async"
            data-side={i === stage ? 'front' : i < stage ? 'turned-away' : 'waiting'}
            className={cn('flip-bottle col-start-1 row-start-1', base, className)}
          />
        ),
      )}
    </div>
  )
}

/** The soft shadow under the floating bottle. */
export function BottleShadow({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <div className="float-shadow h-7 rounded-[50%] bg-black/75 blur-lg" />
    </div>
  )
}
