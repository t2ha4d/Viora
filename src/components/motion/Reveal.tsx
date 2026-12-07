import * as m from 'motion/react-m'
import type { ReactNode } from 'react'
import { useMotionAllowed } from '@/hooks/useMediaQuery'
import { DISTANCE, DURATION, EASE } from '@/lib/motion'

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
}

/**
 * Fades content up the first time it scrolls into view. With reduced motion it renders a plain
 * div, so nothing is ever hidden. Not for above-the-fold content: that would delay LCP.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  if (!useMotionAllowed()) return <div className={className}>{children}</div>
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: DISTANCE }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: DURATION.slow, delay, ease: EASE }}
    >
      {children}
    </m.div>
  )
}
