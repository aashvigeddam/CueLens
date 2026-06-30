"use client"

import { Suspense, useRef, useEffect } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useGLTF, OrbitControls } from "@react-three/drei"
import * as THREE from "three"

// ─── Camera sync — moves camera Z reactively when brainScale changes ──────────

function CameraSync({ z }: { z: number }) {
  const { camera } = useThree()
  useEffect(() => {
    camera.position.z = z
  }, [camera, z])
  return null
}

// ─── Brain mesh ────────────────────────────────────────────────────────────────

function BrainModel({ isScanning }: { isScanning: boolean }) {
  const { scene } = useGLTF("/models/brain.glb")
  const floatRef = useRef<THREE.Group>(null)
  const scanPhase = useRef(0)
  const centeredRef = useRef(false)

  useEffect(() => {
    if (centeredRef.current) return
    centeredRef.current = true

    const box = new THREE.Box3().setFromObject(scene)
    const center = new THREE.Vector3()
    const size = new THREE.Vector3()
    box.getCenter(center)
    box.getSize(size)

    // Center model at origin
    scene.position.sub(center)

    // Scale so longest axis = 2.4 units
    const maxDim = Math.max(size.x, size.y, size.z)
    scene.scale.setScalar(2.4 / maxDim)

    // Re-material: warm pink/coral, PRESERVING the normal map for surface detail
    scene.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh) return
      const original = mesh.material as THREE.MeshStandardMaterial
      mesh.material = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#EFA99A"),
        roughness: 0.58,
        metalness: 0,
        normalMap: original.normalMap ?? null,
        normalScale: original.normalScale
          ? original.normalScale.clone()
          : new THREE.Vector2(1.4, 1.4),
        roughnessMap: original.roughnessMap ?? null,
        aoMap: original.aoMap ?? null,
        aoMapIntensity: 1.2,
        emissive: new THREE.Color("#000000"),
        emissiveIntensity: 0,
      })
    })
  }, [scene])

  useFrame((_, delta) => {
    if (!floatRef.current) return

    // Float: gentle vertical sine, offset downward so brain sits lower in canvas
    floatRef.current.position.y = -0.22 + Math.sin(Date.now() * 0.00085) * 0.09

    // Slow auto-rotate
    floatRef.current.rotation.y += delta * 0.22

    // Scanning: coral emissive pulse
    if (isScanning) {
      scanPhase.current += delta * 1.4
      const pulse = (Math.sin(scanPhase.current) + 1) / 2
      scene.traverse((child) => {
        const mesh = child as THREE.Mesh
        if (!mesh.isMesh) return
        ;(mesh.material as THREE.MeshStandardMaterial).emissive.set("#E85D4F")
        ;(mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse * 0.22
      })
    } else if (scanPhase.current !== 0) {
      scanPhase.current = 0
      scene.traverse((child) => {
        const mesh = child as THREE.Mesh
        if (!mesh.isMesh) return
        ;(mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0
      })
    }
  })

  return (
    <group ref={floatRef}>
      <primitive object={scene} />
    </group>
  )
}

// ─── Exported canvas component ─────────────────────────────────────────────────

interface Brain3DProps {
  isScanning?: boolean
  exploreMode?: boolean
  brainScale?: number  // 0.35–0.85 → maps to camera Z distance
}

export function Brain3D({
  isScanning = false,
  exploreMode = false,
  brainScale = 0.57,
}: Brain3DProps) {
  // Larger brainScale = camera closer = brain appears bigger
  // 0.35 → Z 3.6,  0.85 → Z 1.6,  default 0.57 → ~Z 2.46
  const cameraZ = 3.6 - brainScale * (3.6 - 1.6)

  return (
    <div
      aria-label="3D brain model — scroll to zoom, drag to rotate"
      role="img"
      style={{
        width: "100%",
        height: exploreMode ? 400 : 360,
        transition: "height 0.4s ease",
        cursor: "grab",
      }}
    >
      <Canvas
        camera={{ position: [0, 0.15, cameraZ], fov: 48 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        {/* Low ambient so the normal map stays contrasty */}
        <ambientLight intensity={0.55} color="#FFF4EC" />

        {/* Key light — warm cream, raking from upper-left */}
        <directionalLight position={[-2.2, 2.8, 1.8]} intensity={2.8} color="#FFE0C0" />

        {/* Secondary key from right */}
        <directionalLight position={[2.0, 1.5, 1.5]} intensity={1.0} color="#FFF0E0" />

        {/* Amber fill from lower-right */}
        <pointLight position={[2.5, -0.5, 1.0]} intensity={0.9} color="#F4B942" />

        {/* Coral rim from behind */}
        <pointLight position={[0.2, 0.4, -2.5]} intensity={0.8} color="#E85D4F" />

        {/* Soft top highlight */}
        <pointLight position={[0, 3.5, 0.5]} intensity={0.4} color="#FFF8F0" />

        <CameraSync z={cameraZ} />

        <Suspense fallback={null}>
          <BrainModel isScanning={isScanning} />
        </Suspense>

        <OrbitControls
          target={[0, -0.22, 0]}
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 1.5}
          rotateSpeed={0.55}
          dampingFactor={0.08}
          enableDamping
        />
      </Canvas>
    </div>
  )
}
