import heroBottle from '@/assets/home/hero-bottle.webp'
import { cn } from '@/lib/cn'
import { FEATURED } from './featured'

export function BottleImage({ className }: { className?: string }) {
  return (
    <img
      src={heroBottle}
      alt={FEATURED.imageAlt}
      fetchPriority="high"
      decoding="async"
      className={cn('w-auto drop-shadow-[0_24px_30px_rgb(0_0_0/0.35)]', className)}
    />
  )
}
