import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import poster from '@/assets/home/viora-bottle.webp'
import { useMotionAllowed } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'
import { canRender3D } from './capability'

const BottleScene = lazy(() => import('./BottleScene'))

/** Long enough for the headline to finish typing before any 3D code is fetched. */
const AFTER_TEXT_MS = 2700

/**
 * A still picture of the bottle, which capable devices replace with the real 3D one once the page
 * has settled. Weak devices and reduced motion keep the picture and download nothing else.
 */
export function HeroBottle3D({ className }: { className?: string }) {
  const motion = useMotionAllowed()
  const [load, setLoad] = useState(false)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])

  useEffect(() => {
    if (!motion) return
    const timer = window.setTimeout(() => {
      if (canRender3D()) setLoad(true)
    }, AFTER_TEXT_MS)
    return () => window.clearTimeout(timer)
  }, [motion])

  const show3D = motion && load

  return (
    <div
      role="img"
      aria-label="A bottle of Viora perfume"
      data-bottle={show3D && ready ? '3d' : 'image'}
      className={cn('relative aspect-[3/4]', className)}
    >
      <img
        data-hero-bottle
        src={poster}
        alt=""
        fetchPriority="high"
        className={cn(
          'size-full object-contain transition-opacity duration-(--motion-base)',
          show3D && ready && 'opacity-0',
        )}
      />
      {show3D && (
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-(--motion-base)',
            !ready && 'opacity-0',
          )}
        >
          <Suspense fallback={null}>
            <BottleScene onReady={onReady} />
          </Suspense>
        </div>
      )}
    </div>
  )
}
