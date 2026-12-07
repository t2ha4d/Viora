import { LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

// The animation features load in their own chunk, after the page can already be used.
const loadFeatures = () => import('./features').then((module) => module.default)

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
