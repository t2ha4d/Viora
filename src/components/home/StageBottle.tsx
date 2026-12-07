import type { MotionValue } from 'motion/react'
import { cn } from '@/lib/cn'
import { STAGES } from './featured'
import { VioraBottle } from './VioraBottle'

const base = 'w-auto drop-shadow-[0_24px_30px_rgb(0_0_0/0.35)]'

/** A perfume of one scent family, as pictured in that family's stage. */
export function BottleImage({ stage, className }: { stage: number; className?: string }) {
  return (
    <img
      src={STAGES[stage].image}
      alt={STAGES[stage].imageAlt}
      loading="lazy"
      decoding="async"
      className={cn(base, className)}
    />
  )
}

/**
 * The bottle on the pinned stage. All are stacked; a change turns the old one edge-on, then the new
 * one turns to face us, so it reads as one spin that swaps the bottle. The Viora bottle leads until
 * it reaches the story, where the families' own perfumes take over.
 */
export function FlipBottle({
  stage,
  inStory,
  intro,
  capY,
  className,
}: {
  stage: number
  inStory: boolean
  intro: boolean
  capY: MotionValue<string>
  className?: string
}) {
  const front = inStory ? stage + 1 : 0
  const side = (i: number) => (i === front ? 'front' : i < front ? 'turned-away' : 'waiting')

  return (
    <div className="grid place-items-center [perspective:1000px]">
      <div data-side={side(0)} className="flip-bottle col-start-1 row-start-1">
        <VioraBottle
          intro={intro}
          capY={capY}
          alt={front === 0 ? undefined : ''}
          className={className}
        />
      </div>
      {STAGES.map((s, i) => (
        <img
          key={s.id}
          src={s.image}
          alt={front === i + 1 ? s.imageAlt : ''}
          fetchPriority="low"
          decoding="async"
          data-side={side(i + 1)}
          className={cn('flip-bottle col-start-1 row-start-1', base, className)}
        />
      ))}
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
