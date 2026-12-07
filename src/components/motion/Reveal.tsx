import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useMotionAllowed } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Seconds. */
  delay?: number
}

/**
 * Fades content up the first time it scrolls into view. Plain CSS plus IntersectionObserver, so
 * it costs no animation library on pages that need nothing more. With reduced motion nothing is
 * ever hidden. Not for above-the-fold content: that would delay LCP.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const allowed = useMotionAllowed()
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!allowed || !element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSeen(true)
        observer.disconnect()
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [allowed])

  return (
    <div
      ref={ref}
      data-reveal={allowed && !seen ? 'hidden' : 'shown'}
      className={cn(className)}
      style={{ '--reveal-delay': `${delay}s` } as CSSProperties}
    >
      {children}
    </div>
  )
}
