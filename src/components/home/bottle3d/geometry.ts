import { BufferAttribute, ExtrudeGeometry, Shape } from 'three'

/** A rectangle with its four corners cut, seen from above. */
function cutCorners(width: number, depth: number, cut: number) {
  const x = width / 2
  const z = depth / 2
  const shape = new Shape()
  shape.moveTo(-x + cut, -z)
  shape.lineTo(x - cut, -z)
  shape.lineTo(x, -z + cut)
  shape.lineTo(x, z - cut)
  shape.lineTo(x - cut, z)
  shape.lineTo(-x + cut, z)
  shape.lineTo(-x, z - cut)
  shape.lineTo(-x, -z + cut)
  shape.closePath()
  return shape
}

/**
 * A faceted block: cut corners all round and a single flat chamfer on the top and bottom edges,
 * like cut crystal. Centred on its own middle.
 */
export function facetedBlock(
  width: number,
  height: number,
  depth: number,
  cut: number,
  chamfer: number,
) {
  const geometry = new ExtrudeGeometry(cutCorners(width, depth, cut), {
    depth: height - chamfer * 2,
    bevelThickness: chamfer,
    bevelSize: chamfer,
    bevelOffset: -chamfer,
    bevelSegments: 1,
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.center()

  // Map a picture onto the block as seen from the front.
  const position = geometry.getAttribute('position')
  const uv = new Float32Array(position.count * 2)
  for (let i = 0; i < position.count; i++) {
    uv[i * 2] = position.getX(i) / width + 0.5
    uv[i * 2 + 1] = position.getY(i) / height + 0.5
  }
  geometry.setAttribute('uv', new BufferAttribute(uv, 2))
  // The geometry is not indexed, so this keeps every facet flat and its edges crisp.
  geometry.computeVertexNormals()
  return geometry
}

/** The heavy cap's outline: a circle cut into vertical flutes. */
export function flutedCylinder(radius: number, height: number, flutes: number, chamfer: number) {
  const shape = new Shape()
  const steps = flutes * 4
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2
    // Flat ridge, then a shallow groove.
    const r = i % 4 < 2 ? radius : radius * 0.945
    const point = [Math.cos(angle) * r, Math.sin(angle) * r] as const
    if (i === 0) shape.moveTo(...point)
    else shape.lineTo(...point)
  }
  const geometry = new ExtrudeGeometry(shape, {
    depth: height - chamfer * 2,
    bevelThickness: chamfer,
    bevelSize: chamfer,
    bevelOffset: -chamfer,
    bevelSegments: 2,
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.center()
  geometry.computeVertexNormals()
  return geometry
}
