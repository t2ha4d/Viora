import { useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef, useState } from 'react'
import { Container } from '@/components/ui/Container'
import { useProducts } from '@/hooks/useCatalog'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'
import { SCROLL_SPRING } from '@/lib/motion'
import { PinnedFamilyStory, StackedFamilyStory } from './FamilyStory'
import { CINEMATIC_QUERY } from './featured'
import { Hero } from './Hero'
import { BottleShadow, FlipBottle } from './StageBottle'
import { useOpeningSpray } from './useOpeningSpray'

/**
 * Hero plus the scent families. On large screens one bottle stays on screen, travels from the
 * hero into the story as the page scrolls, and turns into another perfume at each stage.
 */
export function HeroShowcase() {
  const cinematic = useMediaQuery(CINEMATIC_QUERY)
  const { data: products } = useProducts()
  const heroRef = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const spray = useOpeningSpray()

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const progress = useSpring(scrollYProgress, SCROLL_SPRING)
  // True once the bottle has all but landed in the story.
  const [inStory, setInStory] = useState(false)
  useMotionValueEvent(progress, 'change', (value) => setInStory(value > 0.85))
  // The bottle's box is half the container wide, so 100% moves it from the left half to the right.
  const x = useTransform(progress, [0, 1], ['0%', '100%'])
  const rotate = useTransform(progress, [0, 1], [-9, 0])
  const scale = useTransform(progress, [0, 1], [1, 0.84])
  // On the way over, the cap lifts off the bottle and settles back before it turns.
  const capY = useTransform(progress, [0.08, 0.42, 0.74], ['0%', '-22%', '0%'])
  // The story panel has its own plinth, so the hero's shadow stays behind.
  const shadow = useTransform(progress, [0, 0.6], [1, 0])

  return (
    <div className="relative">
      <Hero
        ref={heroRef}
        bottleTravels={cinematic}
        intro={spray.intro}
        spraying={spray.spraying}
        onSprayDone={spray.finish}
      />
      {!products ? (
        // Holds the story's place, so the sections after it do not show under the hero first.
        <div aria-hidden="true" className="h-svh" />
      ) : cinematic ? (
        <PinnedFamilyStory products={products} step={step} onStepChange={setStep} />
      ) : (
        <StackedFamilyStory products={products} />
      )}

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
                    <div className={cn('float-bottle', spray.intro && 'float-after-intro')}>
                      <FlipBottle
                        stage={step}
                        inStory={inStory}
                        intro={spray.intro}
                        capY={capY}
                        className="h-[min(27rem,60svh)]"
                      />
                    </div>
                  </m.div>
                  <m.div
                    style={{ opacity: shadow }}
                    className="absolute left-1/2 top-[calc(50%+min(27rem,60svh)*0.53)] w-60 -translate-x-1/2"
                  >
                    <BottleShadow />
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
