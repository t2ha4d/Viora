import type { Material, WebGLRenderer } from 'three'

/**
 * Glass is drawn in two passes: first what lies behind it, into a texture it can bend, then the
 * picture on screen. These hide a mesh from one of the two.
 */
export function onlyBehindGlass(this: { material: unknown }, renderer: WebGLRenderer) {
  ;(this.material as Material).colorWrite = renderer.getRenderTarget() !== null
}

export function onlyOnScreen(this: { material: unknown }, renderer: WebGLRenderer) {
  ;(this.material as Material).colorWrite = renderer.getRenderTarget() === null
}
