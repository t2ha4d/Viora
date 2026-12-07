import { useEffect, useRef } from 'react'
import { SPRAY } from '@/lib/motion'

interface Particle {
  born: number
  life: number
  vx: number
  vy: number
  radius: number
  alpha: number
}

/** Air resistance: the higher, the sooner droplets stop and hang in the air. */
const DRAG = 3.2

function createSprite() {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 64
  const context = sprite.getContext('2d')!
  const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  glow.addColorStop(0, 'rgba(255, 250, 235, 1)')
  glow.addColorStop(0.35, 'rgba(231, 209, 159, 0.55)')
  glow.addColorStop(1, 'rgba(215, 184, 112, 0)')
  context.fillStyle = glow
  context.fillRect(0, 0, 64, 64)
  return sprite
}

function createParticles(count: number, aim: number, spread: number, reach: number): Particle[] {
  return Array.from({ length: count }, (_, i) => {
    const mist = i % 3 === 0
    const angle = aim + (Math.random() - 0.5) * spread
    const speed = reach * DRAG * (0.15 + Math.random() * 0.85)
    return {
      born: Math.random() * SPRAY.burst,
      life: 0.6 + Math.random() * (SPRAY.total - SPRAY.burst - 0.6),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: mist ? 22 + Math.random() * 34 : 2 + Math.random() * 3.5,
      alpha: mist ? 0.24 : 1,
    }
  })
}

/** Where the atomiser is: the top of the bottle, allowing for its tilt. */
function findNozzle(bottle: HTMLImageElement, tilt: number) {
  const box = bottle.getBoundingClientRect()
  const arm = bottle.offsetHeight * 0.47
  return {
    x: box.left + box.width / 2 - Math.sin(tilt) * arm,
    y: box.top + box.height / 2 - Math.cos(tilt) * arm,
  }
}

/** One short burst of golden mist from the hero bottle, drawn on a canvas over the hero. */
export function SprayBurst({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    const bottle = document.querySelector<HTMLImageElement>('[data-hero-bottle]')
    if (!canvas || !context || !bottle) return onDone()

    let frame = 0
    const start = () => {
      const bounds = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = bounds.width * ratio
      canvas.height = bounds.height * ratio
      context.scale(ratio, ratio)

      // Both versions carry the mist across the title. Phones get fewer particles, which fall
      // faster to reach the text under the bottle.
      const wide = bounds.width >= 1024
      const nozzle = findNozzle(bottle, wide ? 0.157 : 0)
      const particles = wide
        ? createParticles(220, 0.22, 0.9, bounds.width * 0.6)
        : createParticles(80, 0.2, 1.5, bounds.width * 0.5)
      const gravity = wide ? 60 : 280
      const sprite = createSprite()
      let begun = 0

      const draw = (now: number) => {
        begun ||= now
        const time = (now - begun) / 1000
        context.clearRect(0, 0, bounds.width, bounds.height)
        context.globalCompositeOperation = 'lighter'
        for (const p of particles) {
          const age = time - p.born
          if (age < 0 || age > p.life) continue
          const travel = (1 - Math.exp(-DRAG * age)) / DRAG
          const x = nozzle.x - bounds.left + p.vx * travel
          const y = nozzle.y - bounds.top + p.vy * travel + gravity * age * age
          const progress = age / p.life
          const radius = p.radius * (0.3 + progress)
          context.globalAlpha = p.alpha * (1 - progress)
          context.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2)
        }
        if (time < SPRAY.total) frame = requestAnimationFrame(draw)
        else onDone()
      }
      frame = requestAnimationFrame(draw)
    }

    if (bottle.complete) start()
    else bottle.addEventListener('load', start, { once: true })

    return () => {
      bottle.removeEventListener('load', start)
      cancelAnimationFrame(frame)
    }
  }, [onDone])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-testid="spray"
      className="pointer-events-none absolute inset-0 z-20 size-full"
    />
  )
}
