import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Kept modest: the product photos are about 500px wide and blur if enlarged further. */
const ZOOM = 1.6

/** How far one arrow key press moves the view, in percent. */
const STEP = 15

type Point = { x: number; y: number }

const centre: Point = { x: 50, y: 50 }
const clamp = (value: number) => Math.min(100, Math.max(0, value))

function pointIn(element: Element, clientX: number, clientY: number): Point {
  const box = element.getBoundingClientRect()
  return {
    x: clamp(((clientX - box.left) / (box.width || 1)) * 100),
    y: clamp(((clientY - box.top) / (box.height || 1)) * 100),
  }
}

/**
 * Magnifies its content around the pointer: by hovering with a mouse, by tapping (then dragging)
 * on touch screens, and with Enter and the arrow keys.
 */
export function ProductZoom({
  children,
  className,
  layerClassName,
}: {
  children: ReactNode
  className?: string
  /** For effects that must sit on the magnified layer itself, such as blend modes. */
  layerClassName?: string
}) {
  const [zoomed, setZoomed] = useState(false)
  const [point, setPoint] = useState(centre)

  const follow = (event: PointerEvent<HTMLButtonElement>) => {
    const next = pointIn(event.currentTarget, event.clientX, event.clientY)
    if (event.pointerType === 'mouse') {
      setPoint(next)
      setZoomed(true)
    } else if (zoomed) {
      setPoint(next)
    }
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return setZoomed(false)
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    }
    const move = moves[event.key]
    if (!zoomed || !move) return
    event.preventDefault()
    setPoint((p) => ({ x: clamp(p.x + move[0]), y: clamp(p.y + move[1]) }))
  }

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <div
        data-testid="zoom-layer"
        className={cn('transition-transform', layerClassName)}
        style={{
          transform: zoomed ? `scale(${ZOOM})` : undefined,
          transformOrigin: `${point.x}% ${point.y}%`,
        }}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label="Zoom image"
        aria-pressed={zoomed}
        className={cn(
          'absolute inset-0 rounded-3xl',
          // While magnified, dragging pans the picture instead of scrolling the page.
          zoomed ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in',
        )}
        onPointerEnter={follow}
        onPointerMove={follow}
        onPointerLeave={(event) => event.pointerType === 'mouse' && setZoomed(false)}
        onClick={(event) => {
          const keyboard = event.detail === 0
          const type = (event.nativeEvent as globalThis.PointerEvent).pointerType
          // A mouse already zooms by hovering.
          if (!keyboard && type === 'mouse') return
          setPoint(keyboard ? centre : pointIn(event.currentTarget, event.clientX, event.clientY))
          setZoomed((value) => !value)
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setZoomed(false)}
      />
    </div>
  )
}
