import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect } from 'react'
import { WebGLRenderTarget } from 'three'
import { Bottle } from './Bottle'
import { Studio } from './Studio'

/**
 * Prepares the shaders in the background, where the browser can, before anything is drawn: done
 * during the first frame instead, it freezes the page for seconds on a modest graphics chip.
 * Then draws, and reports once that picture is on screen.
 */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera, setFrameloop, invalidate } = useThree()
  useEffect(() => {
    let cancelled = false
    let first = 0
    let second = 0
    const target = new WebGLRenderTarget(1, 1)
    const draw = () => {
      if (cancelled) return
      setFrameloop('demand')
      invalidate()
      first = requestAnimationFrame(() => {
        second = requestAnimationFrame(onReady)
      })
    }
    // Twice: the shaders differ between the screen and the pass the glass looks through.
    const onScreen = gl.compileAsync(scene, camera)
    gl.setRenderTarget(target)
    const behindGlass = gl.compileAsync(scene, camera)
    gl.setRenderTarget(null)
    Promise.all([onScreen, behindGlass]).then(draw, draw)
    return () => {
      cancelled = true
      target.dispose()
      cancelAnimationFrame(first)
      cancelAnimationFrame(second)
    }
  }, [gl, scene, camera, setFrameloop, invalidate, onReady])
  return null
}

/**
 * The 3D bottle on a transparent canvas, so the hero's backdrop stays behind it. It is a still
 * for now: frames are drawn only when something changes.
 */
export default function BottleScene({ onReady }: { onReady: () => void }) {
  return (
    <Canvas
      frameloop="never"
      // The hero tilts and scales the bottle: size the canvas by its layout box, not that outline.
      resize={{ offsetSize: true }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 1.9, 9.4], fov: 24 }}
      onCreated={({ camera }) => camera.lookAt(0, 0.38, 0)}
    >
      <Suspense fallback={null}>
        <Studio />
        <directionalLight position={[-3, 4, 4]} intensity={1.2} />
        <directionalLight position={[4, 1, -3]} intensity={2} color="#ffd9a0" />
        {/* Turned a little, so the side and its facets show. */}
        <group rotation={[0, -0.42, 0]}>
          <Bottle />
        </group>
        <FirstFrame onReady={onReady} />
      </Suspense>
    </Canvas>
  )
}
