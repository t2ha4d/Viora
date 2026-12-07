import { useCallback, useSyncExternalStore } from 'react'

const supported = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'

/** Live result of a CSS media query. False where matchMedia is unavailable. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!supported()) return () => {}
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => supported() && window.matchMedia(query).matches)
}

/** False when the user asked their system for less motion. */
export const useMotionAllowed = () => useMediaQuery('(prefers-reduced-motion: no-preference)')
