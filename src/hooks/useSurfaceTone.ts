import { useLayoutEffect, useState, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'

export type SurfaceTone = 'dark' | 'light'

/** True when one of the page's dark areas (`on-dark`) lies under the given point. */
function isDarkAt(x: number, y: number, bar: Element) {
  for (const area of document.querySelectorAll('.on-dark')) {
    if (area.closest('header') || area.contains(bar)) continue
    const box = area.getBoundingClientRect()
    if (box.left <= x && x < box.right && box.top <= y && y < box.bottom) return true
  }
  return false
}

/**
 * Tells whether a floating bar is over a dark or a light part of the page, from where the dark
 * sections are. This does not use hit testing, which answers wrongly during page transitions.
 */
export function useSurfaceTone(barRef: RefObject<HTMLElement | null>): SurfaceTone {
  const [tone, setTone] = useState<SurfaceTone>('dark')
  const { pathname, search } = useLocation()

  useLayoutEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      const bar = barRef.current
      if (!bar) return
      // A page that is still loading has nothing to judge; keep the current colour.
      if (!document.getElementById('main')?.firstElementChild) return
      const box = bar.getBoundingClientRect()
      const dark = isDarkAt(box.left + box.width / 2, box.top + box.height / 2, bar)
      setTone(dark ? 'dark' : 'light')
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // Pages load lazily and the pinned stages change colour in place, so watch for both.
    const observer = new MutationObserver(schedule)
    observer.observe(document.getElementById('main') ?? document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [barRef, pathname, search])

  return tone
}
