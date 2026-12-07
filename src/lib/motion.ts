/**
 * The single source for the site's timing. Components that animate with motion import these
 * values; CSS reads the same values through the custom properties set by applyMotionVariables.
 */
export const EASE = [0.22, 1, 0.36, 1] as const

/** Seconds. */
export const DURATION = {
  fast: 0.25,
  base: 0.5,
  slow: 0.8,
}

/** Delay between neighbouring items that appear one after another, in seconds. */
export const STAGGER = 0.07

/** How far content travels while fading in, in pixels. */
export const DISTANCE = 24

/** Smooths scroll-linked movement without letting it lag noticeably. */
export const SCROLL_SPRING = { stiffness: 220, damping: 36, restDelta: 0.001 }

/** Softer than SCROLL_SPRING: it has to spread each jump of a mouse wheel over several frames. */
export const WHEEL_SPRING = { stiffness: 90, damping: 22, mass: 0.5, restDelta: 0.0002 }

export const TRANSITION = { duration: DURATION.base, ease: EASE }

/** Delay for the nth item of a group, capped so long lists never keep the visitor waiting. */
export const staggerDelay = (index: number) => Math.min(index, 5) * STAGGER

/** Style for CSS entrance animations (`animate-fade-up`, `animate-rise`). */
export const enterDelay = (index: number) => ({ animationDelay: `${staggerDelay(index)}s` })

export function applyMotionVariables(root: HTMLElement = document.documentElement) {
  root.style.setProperty('--motion-ease', `cubic-bezier(${EASE.join(',')})`)
  root.style.setProperty('--motion-fast', `${DURATION.fast}s`)
  root.style.setProperty('--motion-base', `${DURATION.base}s`)
  root.style.setProperty('--motion-slow', `${DURATION.slow}s`)
  root.style.setProperty('--motion-distance', `${DISTANCE}px`)
}

/** The opening on the home page, in seconds: spray, then the cap closes. About two seconds. */
export const SPRAY = {
  /** A beat after the bottle appears, before the press. */
  delay: 0.3,
  /** How long the nozzle keeps releasing mist. */
  burst: 0.35,
  /** When the last droplet has faded, counted from the press. */
  total: 1.6,
  /** When the cap starts down, counted from the bottle appearing, and how long it takes. */
  capAt: 1.35,
  capFall: 0.75,
}

/** The hero text typing itself in on the first visit, in seconds. It ends at about 2.5. */
export const TYPING = {
  eyebrow: { start: 0.15, step: 0.03 },
  title: { start: 0.65, step: 0.04 },
  lead: { start: 1.75, step: 0.045 },
}
