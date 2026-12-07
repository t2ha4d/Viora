import { useEffect, useState, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'

export type SurfaceTone = 'dark' | 'light'

/**
 * Tells whether a floating bar is over a dark or a light part of the page. Dark areas are the
 * elements marked `on-dark`; the bar looks at what is painted behind its middle.
 */
export function useSurfaceTone(barRef: RefObject<HTMLElement | null>): SurfaceTone {
  const [tone, setTone] = useState<SurfaceTone>('dark')
  const { pathname, search } = useLocation()

  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      const bar = barRef.current
      if (!bar || typeof document.elementsFromPoint !== 'function') return
      const box = bar.getBoundingClientRect()
      const behind = document
        .elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2)
        .find((element) => !bar.contains(element) && !element.closest('header'))
      if (behind) setTone(behind.closest('.on-dark') ? 'dark' : 'light')
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(measure)
    }

    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    // Pages load lazily and the pinned stages change colour in place, so watch for both.
    const observer = new MutationObserver(schedule)
    const root = document.getElementById('main') ?? document.body
    observer.observe(root, {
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
