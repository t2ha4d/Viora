import { useCallback, useEffect, useState } from 'react'
import { useMotionAllowed } from '@/hooks/useMediaQuery'

// Module state: the spray plays once per visit, not again when navigating back to the home page.
let played = false

export function useOpeningSpray() {
  const allowed = useMotionAllowed()
  const [intro] = useState(() => !played && window.scrollY < 40)
  const [spraying, setSpraying] = useState(true)

  useEffect(() => {
    if (intro && allowed) played = true
  }, [intro, allowed])

  const finish = useCallback(() => setSpraying(false), [])
  return { intro: intro && allowed, spraying: intro && allowed && spraying, finish }
}
