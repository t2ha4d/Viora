import avifSmall from '@/assets/home/viora-full-280.avif'
import avifLarge from '@/assets/home/viora-full-540.avif'
import webpSmall from '@/assets/home/viora-full-280.webp'
import webpLarge from '@/assets/home/viora-full-540.webp'
import { cn } from '@/lib/cn'

/** How wide the bottle is drawn, so the browser fetches the smaller file when that is enough. */
const sizes = '(min-width: 1024px) 296px, 55vw'

/**
 * The house bottle of the hero, cut out of its backdrop (scripts/cut-out-viora.mjs). AVIF first:
 * it is about half the weight of the WebP kept for older browsers.
 */
export function VioraBottle({ alt, className }: { alt?: string; className?: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`${avifSmall} 280w, ${avifLarge} 540w`} sizes={sizes} />
      <img
        data-hero-bottle
        src={webpLarge}
        srcSet={`${webpSmall} 280w, ${webpLarge} 540w`}
        sizes={sizes}
        alt={alt ?? 'A bottle of Viora Eau de Parfum'}
        width={540}
        height={790}
        fetchPriority="high"
        decoding="async"
        className={cn('w-auto drop-shadow-[0_24px_30px_rgb(0_0_0/0.35)]', className)}
      />
    </picture>
  )
}
