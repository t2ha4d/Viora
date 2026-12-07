import { ArrowUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

/** How far down the page the button first appears, in screen heights. */
const APPEAR_AFTER = 0.8

const RADIUS = 23
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * A glass button in the corner with a gold ring that fills as the page is read. On phones, where
 * it would sit on top of the content, it shows only while scrolling back up.
 */
export function BackToTop() {
  const [shown, setShown] = useState(false)
  const ring = useRef<SVGCircleElement>(null)

  useEffect(() => {
    let frame = 0
    let last = window.scrollY
    let rising = false
    const narrow = window.matchMedia?.('(width < 48rem)')

    const update = () => {
      frame = 0
      const y = window.scrollY
      // Small jitters do not count as a change of direction.
      if (Math.abs(y - last) > 4) {
        rising = y < last
        last = y
      }
      const range = document.documentElement.scrollHeight - window.innerHeight
      const progress = range > 0 ? Math.min(1, y / range) : 0
      // Written straight to the element: the ring must not re-render React while scrolling.
      ring.current?.style.setProperty('stroke-dashoffset', `${CIRCUMFERENCE * (1 - progress)}`)
      setShown(y > window.innerHeight * APPEAR_AFTER && (!narrow?.matches || rising))
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => {
        // The page's own scroll behaviour applies: smooth, or instant with reduced motion.
        window.scrollTo({ top: 0 })
        document.getElementById('main')?.focus({ preventScroll: true })
      }}
      className={cn(
        'fixed bottom-4 right-4 z-30 grid size-12 place-items-center rounded-full bg-night-900/75 text-gold-300 shadow-lg shadow-night-900/30 backdrop-blur-md transition-[opacity,translate,visibility] hover:bg-night-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-700 sm:bottom-6 sm:right-6',
        // Invisible, not removed: out of the tab order while hidden, and able to fade.
        !shown && 'invisible translate-y-3 opacity-0',
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90">
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          strokeWidth="1"
          className="stroke-gold-500/45"
        />
        <circle
          ref={ring}
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          strokeWidth="2"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          className="stroke-gold-300"
        />
      </svg>
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  )
}
