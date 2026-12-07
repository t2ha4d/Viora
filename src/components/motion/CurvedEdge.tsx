import { useScroll, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import { useMotionAllowed } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'

/**
 * An arch that sits on top of a section, so the section rises over the one above it. The arch
 * flattens as it travels up the screen. Place inside a `relative z-20` section and give it the
 * section's background as a `fill-*` class.
 */
export function CurvedEdge({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const allowed = useMotionAllowed()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] })
  const scaleY = useTransform(scrollYProgress, [0, 1], [1, 0.2])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-full h-[clamp(1.75rem,6vw,5.5rem)] translate-y-px"
    >
      <m.svg
        viewBox="0 0 100 10"
        preserveAspectRatio="none"
        className={cn('block size-full origin-bottom', className)}
        style={{ scaleY: allowed ? scaleY : 0.6 }}
      >
        <path d="M0 10Q50 -10 100 10Z" />
      </m.svg>
    </div>
  )
}
