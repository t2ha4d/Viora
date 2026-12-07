import { useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { Container } from '@/components/ui/Container'
import { useMotionAllowed } from '@/hooks/useMediaQuery'
import { applyPoses, arcPose, swipePose } from '@/lib/runway'

interface RailProps {
  heading: ReactNode
  footer: ReactNode
  children: ReactNode
}

const items = (track: HTMLElement) => Array.from(track.children) as HTMLElement[]

/** Calls `update` whenever the row or its cards change size, or the cards are replaced. */
function useLayoutWatch(ref: RefObject<HTMLElement | null>, update: () => void) {
  useEffect(() => {
    const track = ref.current
    if (!track) return
    const resize = new ResizeObserver(update)
    const watch = () => {
      for (const element of [track, ...items(track)]) resize.observe(element)
      update()
    }
    const mutation = new MutationObserver(watch)
    mutation.observe(track, { childList: true })
    watch()
    return () => {
      resize.disconnect()
      mutation.disconnect()
    }
  }, [ref, update])
}

/** The sides of the stage dissolve into the page instead of cutting the cards off. */
function Fades() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[clamp(1.5rem,12vw,11rem)] bg-gradient-to-r from-ivory to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[clamp(1.5rem,12vw,11rem)] bg-gradient-to-l from-ivory to-transparent"
      />
    </>
  )
}

/**
 * Pins the section and turns vertical scrolling into sideways movement of the cards along a
 * shallow arc. The page still scrolls normally: nothing intercepts the wheel or touch.
 */
export function PinnedRail({ heading, footer, children }: RailProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  // The side padding lets the second card start, and the second to last end, at centre stage.
  const [size, setSize] = useState({ distance: 0, side: 24 })

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })
  const x = useTransform(scrollYProgress, (progress) => -progress * size.distance)

  const pose = useCallback((shift: number) => {
    const frame = frameRef.current
    const track = trackRef.current
    if (!frame || !track) return
    const half = frame.clientWidth / 2
    applyPoses(items(track), (centre) => arcPose((centre + shift - half) / half))
  }, [])

  const measure = useCallback(() => {
    const frame = frameRef.current
    const track = trackRef.current
    const card = track?.firstElementChild as HTMLElement | null | undefined
    if (!frame || !track || !card) return
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const side = Math.max(24, Math.round(frame.clientWidth / 2 - card.offsetWidth * 1.5 - gap))
    const distance = Math.max(0, track.scrollWidth - frame.clientWidth)
    setSize((old) => (old.side === side && old.distance === distance ? old : { distance, side }))
    pose(-scrollYProgress.get() * distance)
  }, [pose, scrollYProgress])

  useLayoutWatch(trackRef, measure)
  useMotionValueEvent(x, 'change', pose)

  // A card reached with the keyboard may be off to the side: scroll the page until it is as close
  // to centre stage as it can get. Runs a frame later, to override the browser's own scroll.
  const revealFocused = (event: FocusEvent) => {
    const target = event.target as HTMLElement
    const item = target.closest('ul > li:not(ul ul > li)') as HTMLElement | null
    if (!item || !target.matches(':focus-visible')) return
    requestAnimationFrame(() => {
      const section = sectionRef.current
      const frame = frameRef.current
      if (!section || !frame) return
      const top = section.getBoundingClientRect().top + window.scrollY
      const wanted = item.offsetLeft + item.offsetWidth / 2 - frame.clientWidth / 2
      const shift = Math.max(0, Math.min(size.distance, wanted))
      window.scrollTo({ top: top + shift, behavior: 'instant' })
    })
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="new-title"
      style={{ height: `calc(100svh + ${size.distance}px)` }}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-2 pt-(--header-h)">
        <Container>{heading}</Container>
        <div className="relative">
          {/* overflow-x-clip (not hidden) so focusing a card cannot scroll this box by itself. */}
          <div ref={frameRef} className="overflow-x-clip py-9">
            <m.ul
              ref={trackRef}
              className="relative flex w-max gap-6"
              style={{ x, paddingInline: size.side }}
              onFocus={revealFocused}
            >
              {children}
            </m.ul>
          </div>
          <Fades />
        </div>
        <Container>{footer}</Container>
      </div>
    </section>
  )
}

/** Phones, short screens and reduced motion: a swipeable row whose middle card grows. */
export function SwipeRail({ heading, footer, children }: RailProps) {
  const trackRef = useRef<HTMLUListElement>(null)
  const motion = useMotionAllowed()

  const pose = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    if (!motion) {
      applyPoses(items(track), () => ({ transform: '', opacity: '' }))
      return
    }
    const middle = track.scrollLeft + track.clientWidth / 2
    applyPoses(items(track), (centre, width) => swipePose((centre - middle) / width))
  }, [motion])

  useLayoutWatch(trackRef, pose)

  return (
    <section aria-labelledby="new-title" className="py-16 sm:py-20">
      <Container>{heading}</Container>
      <div className="relative mt-2">
        <ul
          ref={trackRef}
          onScroll={pose}
          className="relative flex snap-x snap-mandatory gap-3 overflow-x-auto px-[15vw] py-8 sm:px-[calc(50%-8rem)]"
        >
          {children}
        </ul>
        <Fades />
      </div>
      <Container>{footer}</Container>
    </section>
  )
}
