import { useThree } from '@react-three/fiber'
import { useLayoutEffect } from 'react'
import {
  BackSide,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
} from 'three'

/** Softboxes around the bottle: [colour, strength, width, height, x, y, z]. */
const panels: [string, number, number, number, number, number, number][] = [
  ['#ffffff', 7, 1.1, 9, -6, 1, 3], // tall strip, front left
  ['#fff1d4', 4, 0.5, 9, 6.5, 1, 1], // thin strip, right
  ['#ffffff', 3, 7, 3, 0, 7, 2], // ceiling
  ['#ffd48a', 2, 6, 5, 3, 0, -7], // warm light behind
  ['#8ea2ff', 1.2, 4, 6, -5, 0, -5], // cool rim, the night of the page
  ['#d7b870', 0.7, 10, 6, 0, -6, 1], // gold floor bounce
  ['#ffffff', 2.5, 2, 2, 3, 3, 7], // key
  ['#ffe8bd', 0.9, 7, 5, 1, 1, 9], // broad fill, so the gold is not black from the front
]

/** Reflections for the glass and gold, built here so nothing has to be downloaded. */
export function Studio() {
  const get = useThree((state) => state.get)

  useLayoutEffect(() => {
    const { gl, scene, invalidate } = get()
    const room = new Scene()
    room.add(
      new Mesh(
        new SphereGeometry(20, 32, 16),
        new MeshBasicMaterial({ color: '#171a2c', side: BackSide }),
      ),
    )
    for (const [color, strength, width, height, x, y, z] of panels) {
      const material = new MeshBasicMaterial({
        color: new Color(color).multiplyScalar(strength),
        side: DoubleSide,
      })
      const panel = new Mesh(new PlaneGeometry(width, height), material)
      panel.position.set(x, y, z)
      panel.lookAt(0, 0, 0)
      room.add(panel)
    }
    const generator = new PMREMGenerator(gl)
    const target = generator.fromScene(room, 0.01)
    scene.environment = target.texture
    invalidate()
    return () => {
      scene.environment = null
      target.dispose()
      generator.dispose()
      room.traverse((object) => {
        if (!(object instanceof Mesh)) return
        object.geometry.dispose()
        ;(object.material as MeshBasicMaterial).dispose()
      })
    }
  }, [get])

  return null
}
