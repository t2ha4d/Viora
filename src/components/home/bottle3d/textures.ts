import { CanvasTexture, SRGBColorSpace } from 'three'

function canvasTexture(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** Amber with light gathered low in the middle and deepening towards the glass walls. */
export const liquidTexture = () =>
  canvasTexture(512, 512, (context) => {
    context.fillStyle = '#8a4306'
    context.fillRect(0, 0, 512, 512)
    const glow = context.createRadialGradient(300, 330, 10, 270, 290, 330)
    glow.addColorStop(0, '#ffd884')
    glow.addColorStop(0.3, '#f0a832')
    glow.addColorStop(0.65, '#c26d10')
    glow.addColorStop(1, '#713303')
    context.fillStyle = glow
    context.fillRect(0, 0, 512, 512)
  })

/** A quiet night-blue plaque: a gold hairline and the house's own logo. */
export const labelTexture = (logo: CanvasImageSource & { width: number; height: number }) =>
  canvasTexture(640, 420, (context) => {
    context.fillStyle = '#060b20'
    context.fillRect(0, 0, 640, 420)
    context.strokeStyle = '#d7b870'
    context.lineWidth = 4
    context.strokeRect(22, 22, 596, 376)
    const width = 440
    const height = (width * logo.height) / logo.width
    context.drawImage(logo, (640 - width) / 2, (420 - height) / 2, width, height)
  })

/**
 * What the glass bends: the hero's night with its warm and cool glows, and two soft shafts of
 * light for the facets to break up. Never seen directly.
 */
export const nightTexture = () =>
  canvasTexture(512, 512, (context) => {
    context.fillStyle = '#3c3937'
    context.fillRect(0, 0, 512, 512)
    const glow = (x: number, y: number, radius: number, color: string) => {
      const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
      gradient.addColorStop(0, color)
      gradient.addColorStop(1, 'rgba(0,0,0,0)')
      context.fillStyle = gradient
      context.fillRect(0, 0, 512, 512)
    }
    glow(150, 150, 300, 'rgba(214, 186, 132, 0.75)')
    glow(430, 440, 260, 'rgba(70, 88, 190, 0.5)')
    glow(260, 390, 170, 'rgba(255, 214, 135, 0.85)')
    for (const [x, width, alpha] of [
      [150, 26, 0.6],
      [372, 12, 0.7],
    ]) {
      const beam = context.createLinearGradient(x - width, 0, x + width, 0)
      beam.addColorStop(0, 'rgba(255,244,215,0)')
      beam.addColorStop(0.5, `rgba(255,244,215,${alpha})`)
      beam.addColorStop(1, 'rgba(255,244,215,0)')
      context.fillStyle = beam
      context.fillRect(x - width, 0, width * 2, 512)
    }
  })
