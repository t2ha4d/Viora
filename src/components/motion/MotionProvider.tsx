import { LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

const WAKE_EVENTS = ['scroll', 'pointerdown', 'keydown'] as const

/** Resolves on the first sign of use, or after a short quiet period. */
function firstUse(timeout = 2000): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer)
      WAKE_EVENTS.forEach((name) => window.removeEventListener(name, done))
      resolve()
    }
    const timer = setTimeout(done, timeout)
    WAKE_EVENTS.forEach((name) => window.addEventListener(name, done, { passive: true }))
  })
}

// Scroll-linked effects only matter once the visitor moves, so their code must not compete
// with the first images for bandwidth. Until it arrives, elements simply rest in place.
const loadFeatures = () =>
  firstUse()
    .then(() => import('./features'))
    .then((module) => module.default)

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
