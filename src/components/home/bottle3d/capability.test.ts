import { describe, expect, it, vi } from 'vitest'
import { canRender3D } from './capability'

const device = (extra: object) =>
  ({ hardwareConcurrency: 8, deviceMemory: 8, ...extra }) as unknown as Navigator

function withWebGL(available: boolean) {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    available ? ({ getExtension: () => null } as unknown as RenderingContext) : null,
  )
}

describe('canRender3D', () => {
  it('accepts a capable device with hardware WebGL', () => {
    withWebGL(true)
    expect(canRender3D(device({}))).toBe(true)
  })

  it('refuses weak, data-saving or slow devices, and software rendering', () => {
    withWebGL(true)
    expect(canRender3D(device({ hardwareConcurrency: 2 }))).toBe(false)
    expect(canRender3D(device({ deviceMemory: 4 }))).toBe(false)
    expect(canRender3D(device({ connection: { saveData: true } }))).toBe(false)
    expect(canRender3D(device({ connection: { effectiveType: 'slow-2g' } }))).toBe(false)
    withWebGL(false)
    expect(canRender3D(device({}))).toBe(false)
  })
})
