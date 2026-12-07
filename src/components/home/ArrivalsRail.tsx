import { useScroll, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { Container } from '@/components/ui/Container'

interface RailProps {
  heading: ReactNode
  footer: ReactNode
  children: ReactNode
}

/**
 * Pins the section and turns vertical scrolling into sideways movement of the cards. The page
 * still scrolls normally: nothing intercepts the wheel or touch.
 */
export function PinnedRail({ heading, footer, children }: RailProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const [distance, setDistance] = useState(0)

  useEffect(() => {
    const frame = frameRef.current
    const track = trackRef.current
    if (!frame || !track) return
    const measure = () => setDistance(Math.max(0, track.scrollWidth - frame.clientWidth))
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    observer.observe(track)
    return () => observer.disconnect()
  }, [])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })
  const x = useTransform(scrollYProgress, (progress) => -progress * distance)

  // A card reached with the keyboard may be off to the side: move the page so it shows first in
  // line. Runs a frame later, to override the browser's own (smooth) scroll to the focused link.
  const revealFocused = (event: FocusEvent) => {
    const target = event.target as HTMLElement
    const item = target.closest('li')
    if (!item || !target.matches(':focus-visible')) return
    requestAnimationFrame(() => {
      const section = sectionRef.current
      if (!section) return
      const top = section.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: top + Math.min(distance, item.offsetLeft), behavior: 'instant' })
    })
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="new-title"
      style={{ height: `calc(100svh + ${distance}px)` }}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-6 pt-(--header-h)">
        <Container>{heading}</Container>
        <Container>
          {/* overflow-x-clip (not hidden) so focusing a card cannot scroll this box by itself. */}
          <div ref={frameRef} className="overflow-x-clip py-2">
            <m.ul
              ref={trackRef}
              className="relative flex w-max gap-6"
              style={{ x }}
              onFocus={revealFocused}
            >
              {children}
            </m.ul>
          </div>
        </Container>
        <Container>{footer}</Container>
      </div>
    </section>
  )
}

/** Phones, short screens and reduced motion: a plain swipeable row. */
export function SwipeRail({ heading, footer, children }: RailProps) {
  return (
    <section aria-labelledby="new-title" className="py-16 sm:py-20">
      <Container>
        {heading}
        <ul className="relative mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
          {children}
        </ul>
        <div className="mt-6">{footer}</div>
      </Container>
    </section>
  )
}
