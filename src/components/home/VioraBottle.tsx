import avifSmall from '@/assets/home/viora-full-280.avif'
import avifMedium from '@/assets/home/viora-full-400.avif'
import avifLarge from '@/assets/home/viora-full-540.avif'
import webpSmall from '@/assets/home/viora-full-280.webp'
import webpMedium from '@/assets/home/viora-full-400.webp'
import webpLarge from '@/assets/home/viora-full-540.webp'
import { cn } from '@/lib/cn'

/** How wide the bottle is drawn, so the browser fetches the smaller file when that is enough. */
// On phones its height is 36% of the screen, so its width is about a quarter of that height.
const sizes = '(min-width: 1024px) 296px, 25vh'

const avif = `${avifSmall} 280w, ${avifMedium} 400w, ${avifLarge} 540w`
const webp = `${webpSmall} 280w, ${webpMedium} 400w, ${webpLarge} 540w`

/**
 * The house bottle of the hero, cut out of its backdrop (scripts/cut-out-viora.mjs). AVIF first:
 * it is about half the weight of the WebP kept for older browsers.
 */
export function VioraBottle({ alt, className }: { alt?: string; className?: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={avif} sizes={sizes} />
      <img
        data-hero-bottle
        src={webpLarge}
        srcSet={webp}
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
