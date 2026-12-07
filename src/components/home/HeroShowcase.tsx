import { useScroll, useSpring, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import { Container } from '@/components/ui/Container'
import { useProduct } from '@/hooks/useCatalog'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { SCROLL_SPRING } from '@/lib/motion'
import { BottleImage } from './BottleImage'
import { CINEMATIC_QUERY, FEATURED } from './featured'
import { Hero } from './Hero'
import { PinnedNotesStory, StackedNotesStory } from './NotesStory'

/**
 * Hero plus the featured perfume's story. On large screens one bottle stays on screen and
 * travels from the hero into the story as the page scrolls (transform only, no layout work).
 */
export function HeroShowcase() {
  const cinematic = useMediaQuery(CINEMATIC_QUERY)
  const { data: product } = useProduct(FEATURED.slug)
  const heroRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const progress = useSpring(scrollYProgress, SCROLL_SPRING)
  // The bottle's box is half the container wide, so 100% moves it from the left half to the right.
  const x = useTransform(progress, [0, 1], ['0%', '100%'])
  const rotate = useTransform(progress, [0, 1], [-9, 0])
  const scale = useTransform(progress, [0, 1], [1, 0.84])

  return (
    <div className="relative">
      <Hero ref={heroRef} bottleTravels={cinematic} />
      {product &&
        (cinematic ? (
          <PinnedNotesStory product={product} />
        ) : (
          <StackedNotesStory product={product} />
        ))}

      {cinematic && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <div className="sticky top-0 h-svh pt-(--header-h)">
            <Container className="h-full">
              <div className="relative h-full">
                <m.div
                  data-testid="travelling-bottle"
                  className="absolute inset-y-0 left-0 grid w-1/2 place-items-center"
                  style={{ x }}
                >
                  <m.div style={{ rotate, scale }}>
                    <BottleImage className="h-[min(24.5rem,56svh)]" />
                  </m.div>
                </m.div>
              </div>
            </Container>
          </div>
        </div>
      )}
    </div>
  )
}
