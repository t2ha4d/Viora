import type { MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import { useState } from 'react'
import capAvif280 from '@/assets/home/viora-cap-280.avif'
import capWebp280 from '@/assets/home/viora-cap-280.webp'
import capAvif400 from '@/assets/home/viora-cap-400.avif'
import capWebp400 from '@/assets/home/viora-cap-400.webp'
import capAvif540 from '@/assets/home/viora-cap-540.avif'
import capWebp540 from '@/assets/home/viora-cap-540.webp'
import openAvif280 from '@/assets/home/viora-open-280.avif'
import openWebp280 from '@/assets/home/viora-open-280.webp'
import openAvif400 from '@/assets/home/viora-open-400.avif'
import openWebp400 from '@/assets/home/viora-open-400.webp'
import openAvif540 from '@/assets/home/viora-open-540.avif'
import openWebp540 from '@/assets/home/viora-open-540.webp'
import { cn } from '@/lib/cn'
import { SPRAY } from '@/lib/motion'

// On phones its height is 36% of the screen, so its width is about a quarter of that height.
const sizes = '(min-width: 1024px) 296px, 25vh'

const set = (small: string, medium: string, large: string) =>
  `${small} 280w, ${medium} 400w, ${large} 540w`

const layers = {
  open: {
    avif: set(openAvif280, openAvif400, openAvif540),
    webp: set(openWebp280, openWebp400, openWebp540),
    src: openWebp540,
  },
  cap: {
    avif: set(capAvif280, capAvif400, capAvif540),
    webp: set(capWebp280, capWebp400, capWebp540),
    src: capWebp540,
  },
}

/** Where the atomiser's nozzle sits in the picture, as a share of its width and height. */
const NOZZLE = { left: '55.1%', top: '7.9%' }

interface VioraBottleProps {
  /** Plays the opening: sprays with the cap raised, then the cap comes down and closes. */
  intro?: boolean
  /** Moves the cap with the scroll, as a share of the bottle's height. */
  capY?: MotionValue<string>
  alt?: string
  className?: string
}

/**
 * The house bottle: the uncapped bottle with its cap as a second layer of the same size, so
 * together they are the closed bottle and the cap can leave it (see scripts/cut-out-viora.mjs).
 */
export function VioraBottle({ intro = false, capY, alt, className }: VioraBottleProps) {
  const [loaded, setLoaded] = useState(0)
  // The opening waits for both pictures, so nothing happens to a bottle that is not there yet.
  const playing = intro && loaded >= 2
  const onLoad = () => setLoaded((n) => n + 1)

  const layer = (name: keyof typeof layers, props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <picture>
      <source type="image/avif" srcSet={layers[name].avif} sizes={sizes} />
      <img
        src={layers[name].src}
        srcSet={layers[name].webp}
        sizes={sizes}
        width={540}
        height={790}
        fetchPriority="high"
        decoding="async"
        onLoad={onLoad}
        {...props}
      />
    </picture>
  )

  return (
    <div
      data-viora
      className={cn('viora relative w-fit', playing && 'spray-press')}
      style={playing ? { animationDelay: `${SPRAY.delay}s` } : undefined}
    >
      {layer('open', {
        alt: alt ?? 'A bottle of Viora Eau de Parfum',
        className: cn('w-auto drop-shadow-[0_24px_30px_rgb(0_0_0/0.35)]', className),
        ...{ 'data-hero-bottle': true },
      })}
      <m.div className="absolute inset-0" style={capY ? { y: capY } : undefined}>
        {layer('cap', {
          alt: '',
          className: cn('size-full', intro && (playing ? 'cap-close' : 'cap-raised')),
          style: playing
            ? { animationDelay: `${SPRAY.capAt}s`, animationDuration: `${SPRAY.capFall}s` }
            : undefined,
        })}
      </m.div>
      <span aria-hidden="true" data-nozzle className="absolute size-0" style={NOZZLE} />
    </div>
  )
}
