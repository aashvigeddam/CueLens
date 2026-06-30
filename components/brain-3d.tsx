"use client"

import { Suspense, useRef, useEffect } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { useGLTF, OrbitControls } from "@react-three/drei"
import * as THREE from "three"

// ─── Brain mesh ────────────────────────────────────────────────────────────────

const WARM_MATERIAL = new THREE.MeshStandardMaterial({
  color: new THREE.Color("#EFA99A"),
  roughness: 0.62,
  metalness: 0,
  emissive: new THREE.Color("#000000"),
  emissiveIntensity: 0,
})

function BrainModel({ isScanning }: { isScanning: boolean }) {
  const { scene } = useGLTF("/models/brain.glb")
  const groupRef = useRef<THREE.Group>(null)
  const scanPhase = useRef(0)

  useEffect(() => {
    // Compute bounding box of the whole scene so we can center + scale it
    const box = new THREE.Box3().setFromObject(scene)
    const center = new THREE.Vector3()
    const size = new THREE.Vector3()
    box.getCenter(center)
    box.getSize(size)

    // Shift model so its center sits at origin
    scene.position.sub(center)

    // Scale so the longest axis fits inside ~1.8 units
    const maxDim = Math.max(size.x, size.y, size.z)
    const targetSize = 1.8
    const scale = targetSize / maxDim
    scene.scale.setScalar(scale)

    // Re-material: warm pink/coral brain
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.material = WARM_MATERIAL.clone()
        mesh.castShadow = false
        mesh.receiveShadow = false
      }
    })
  }, [scene])

  useFrame((_, delta) => {
    if (!groupRef.current) return

    // Gentle float
    groupRef.current.position.y = Math.sin(Date.now() * 0.0008) * 0.07

    // Slow horizontal auto-rotate
    groupRef.current.rotation.y += delta * 0.22

    // Scanning: pulse emissive coral
    if (isScanning) {
      scanPhase.current += delta * 1.4
      const pulse = (Math.sin(scanPhase.current) + 1) / 2
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial
          mat.emissive.set("#E85D4F")
          mat.emissiveIntensity = pulse * 0.22
        }
      })
    } else {
      if (scanPhase.current !== 0) {
        scanPhase.current = 0
        scene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial
            mat.emissiveIntensity = 0
          }
        })
      }
    }
  })

  return <primitive ref={groupRef} object={scene} />
}

// ─── Exported canvas component ─────────────────────────────────────────────────

interface Brain3DProps {
  isScanning?: boolean
  exploreMode?: boolean
}

export function Brain3D({ isScanning = false, exploreMode = false }: Brain3DProps) {
  return (
    <div
      aria-label="3D brain model — drag to rotate"
      role="img"
      style={{
        width: "100%",
        height: exploreMode ? 380 : 330,
        transition: "height 0.4s ease",
        cursor: "grab",
      }}
    >
      <Canvas
        camera={{ position: [0, 0.1, 2.6], fov: 46 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        {/* Soft warm ambient */}
        <ambientLight intensity={1.4} color="#FFF4EC" />

        {/* Key light — warm cream, upper left front */}
        <directionalLight
          position={[-2, 2.5, 2.5]}
          intensity={2.2}
          color="#FFE4CC"
        />

        {/* Fill light — soft amber from right */}
        <pointLight position={[2.5, 0.5, 1.5]} intensity={1.1} color="#F4B942" />

        {/* Coral rim from behind-below */}
        <pointLight position={[0, -0.8, -2]} intensity={0.6} color="#E85D4F" />

        {/* Top highlight — bone white */}
        <pointLight position={[0, 3, 0.5]} intensity={0.5} color="#FFF8F0" />

        <Suspense fallback={null}>
          <BrainModel isScanning={isScanning} />
        </Suspense>

        <OrbitControls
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
