import { useLoader } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { CatmullRomCurve3, TextureLoader, TubeGeometry, Vector3 } from 'three'
import logo from '@/assets/viora-logo.webp'
import { facetedBlock, flutedCylinder } from './geometry'
import { onlyBehindGlass, onlyOnScreen } from './passes'
import { labelTexture, liquidTexture, nightTexture } from './textures'

/** Overall body size; everything else is placed from it. */
const BODY = { width: 2.05, height: 2.2, depth: 1.05 }
const TOP = BODY.height / 2

function Gold({ roughness = 0.24 }: { roughness?: number }) {
  return (
    <meshStandardMaterial
      color="#f2cf86"
      metalness={1}
      roughness={roughness}
      envMapIntensity={1.5}
    />
  )
}

/** The house bottle. Each part is its own named group, so it can be moved by itself later. */
export function Bottle() {
  const image = useLoader(TextureLoader, logo)

  const parts = useMemo(() => {
    const tube = new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(0, TOP + 0.2, 0.25),
        new Vector3(0, TOP - 0.45, 0.4),
        new Vector3(0.02, -0.4, 0.41),
        new Vector3(0.28, -0.78, 0.41),
      ]),
      40,
      0.022,
      10,
    )
    return {
      glass: facetedBlock(BODY.width, BODY.height, BODY.depth, 0.2, 0.17),
      // Stops well above the floor of the bottle, leaving a thick glass foot.
      liquid: facetedBlock(1.75, 1.42, 0.76, 0.13, 0.07),
      cap: flutedCylinder(0.56, 0.92, 36, 0.045),
      tube,
      liquidMap: liquidTexture(),
      labelMap: labelTexture(image.image),
      nightMap: nightTexture(),
    }
  }, [image])

  useEffect(() => () => Object.values(parts).forEach((resource) => resource.dispose()), [parts])

  return (
    <group>
      {/* Behind the bottle, only for the glass to refract: the page itself is not in the canvas. */}
      <mesh position={[0, 0.2, -1.6]} rotation={[0, 0.42, 0]} onBeforeRender={onlyBehindGlass}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial map={parts.nightMap} toneMapped={false} />
      </mesh>

      <group name="liquid" position={[0, -0.13, 0]}>
        <mesh geometry={parts.liquid}>
          <meshPhysicalMaterial
            map={parts.liquidMap}
            emissiveMap={parts.liquidMap}
            emissive="#ffffff"
            emissiveIntensity={0.42}
            roughness={0.12}
            clearcoat={1}
            envMapIntensity={0.55}
          />
        </mesh>
      </group>

      <group name="tube">
        <mesh geometry={parts.tube}>
          <meshStandardMaterial color="#ffe6ad" roughness={0.2} metalness={0.35} />
        </mesh>
      </group>

      <group name="glass">
        <mesh geometry={parts.glass}>
          <meshPhysicalMaterial
            transmission={1}
            thickness={0.55}
            ior={1.52}
            roughness={0.015}
            clearcoat={1}
            clearcoatRoughness={0.02}
            attenuationColor="#fff3da"
            attenuationDistance={3}
            envMapIntensity={1.6}
          />
        </mesh>
        {/* Neck */}
        <mesh position={[0, TOP + 0.06, 0]}>
          <cylinderGeometry args={[0.29, 0.29, 0.14, 32]} />
          <meshPhysicalMaterial transmission={1} thickness={0.3} roughness={0.02} />
        </mesh>
      </group>

      <group name="label" position={[0, -0.16, BODY.depth / 2 + 0.004]}>
        {/* Left out of the refraction, or the glass would show a second, shifted label. */}
        <mesh onBeforeRender={onlyOnScreen}>
          <planeGeometry args={[1.04, 0.68]} />
          <meshBasicMaterial map={parts.labelMap} toneMapped={false} />
        </mesh>
      </group>

      <group name="collar" position={[0, TOP + 0.24, 0]}>
        <mesh>
          <cylinderGeometry args={[0.38, 0.38, 0.24, 48]} />
          <Gold />
        </mesh>
        {[-0.12, 0.12].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.028, 12, 64]} />
            <Gold roughness={0.08} />
          </mesh>
        ))}
      </group>

      <group name="spray" position={[0, TOP + 0.55, 0]}>
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.14, 24]} />
          <Gold />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.3, 40]} />
          <Gold />
        </mesh>
        <mesh position={[0.17, 0.1, 0.1]} rotation={[0, -0.53, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.07, 16]} />
          <meshStandardMaterial color="#2b2008" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>

      <group name="cap" position={[0, TOP + 0.84, 0]}>
        <mesh geometry={parts.cap}>
          <Gold roughness={0.2} />
        </mesh>
        {/* A polished plate sits on top of the fluted body. */}
        <mesh position={[0, 0.49, 0]}>
          <cylinderGeometry args={[0.48, 0.53, 0.07, 64]} />
          <Gold roughness={0.07} />
        </mesh>
      </group>
    </group>
  )
}
