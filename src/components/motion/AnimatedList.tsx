import { AnimatePresence, LazyMotion } from 'motion/react'
import * as m from 'motion/react-m'
import type { ReactNode } from 'react'
import { useMotionAllowed } from '@/hooks/useMediaQuery'
import { TRANSITION } from '@/lib/motion'

// Reordering needs the larger feature set, so only pages with such lists download it.
const loadFeatures = () => import('./featuresMax').then((module) => module.default)

interface AnimatedListProps<T> {
  items: T[]
  itemKey: (item: T) => string
  children: (item: T, index: number) => ReactNode
  className?: string
  itemClassName?: string
}

/**
 * A list whose items glide to their new places when it is reordered or filtered, and fade out
 * when removed. With reduced motion it is a plain list.
 */
export function AnimatedList<T>({
  items,
  itemKey,
  children,
  className,
  itemClassName,
}: AnimatedListProps<T>) {
  if (!useMotionAllowed()) {
    return (
      <ul className={className}>
        {items.map((item, i) => (
          <li key={itemKey(item)} className={itemClassName}>
            {children(item, i)}
          </li>
        ))}
      </ul>
    )
  }
  return (
    <LazyMotion features={loadFeatures} strict>
      <ul className={`relative ${className ?? ''}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((item, i) => (
            <m.li
              key={itemKey(item)}
              layout="position"
              exit={{ opacity: 0, scale: 0.95 }}
              transition={TRANSITION}
              className={itemClassName}
            >
              {children(item, i)}
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
    </LazyMotion>
  )
}
