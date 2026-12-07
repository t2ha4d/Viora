import { useEffect, useState, type RefObject } from 'react'

/**
 * Turns true once the element is within `margin` of the screen. Native lazy loading starts much
 * earlier than that, which on phones makes far-off photos compete with the hero.
 */
export function useNearViewport(ref: RefObject<Element | null>, margin = '500px') {
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const element = ref.current
    if (!element || near) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true)
      },
      { rootMargin: margin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, margin, near])

  return near
}
