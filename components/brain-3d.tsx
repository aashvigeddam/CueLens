"use client"

import { Suspense, useRef, useEffect } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { useGLTF, OrbitControls, Environment } from "@react-three/drei"
import * as THREE from "three"

// ─── Brain mesh ────────────────────────────────────────────────────────────────

function BrainModel({ isScanning }: { isScanning: boolean }) {
  const { scene } = useGLTF("/models/brain.glb")
  const groupRef = useRef<THREE.Group>(null)
  const scanPhase = useRef(0)

  // Re-material: warm ivory with subtle coral/amber tint
  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#F5EFE6"),
          roughness: 0.72,
          metalness: 0.04,
        })
        mesh.material = mat
        mesh.castShadow = true
        mesh.receiveShadow = true
      }
    })
  }, [scene])

  useFrame((_, delta) => {
    if (!groupRef.current) return

    // Gentle float
    groupRef.current.position.y =
      Math.sin(Date.now() * 0.0008) * 0.06

    // Slow auto-rotate
    groupRef.current.rotation.y += delta * 0.22

    // Scanning: pulse emissive coral sweep
    if (isScanning) {
      scanPhase.current += delta * 1.4
      const pulse = (Math.sin(scanPhase.current) + 1) / 2
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial
          mat.emissive = new THREE.Color("#E85D4F")
          mat.emissiveIntensity = pulse * 0.18
        }
      })
    } else {
      scanPhase.current = 0
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial
          mat.emissiveIntensity = 0
        }
      })
    }
  })

  return <primitive ref={groupRef} object={scene} />
}

// ─── Soft ground glow plane ────────────────────────────────────────────────────

function GroundGlow() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]} receiveShadow>
      <planeGeometry args={[6, 6]} />
      <meshStandardMaterial
        color="#FFD8B8"
        transparent
        opacity={0.18}
        roughness={1}
      />
    </mesh>
  )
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
        height: exploreMode ? 340 : 300,
        transition: "height 0.4s ease",
        cursor: "grab",
      }}
    >
      <Canvas
        shadows
        camera={{ position: [0, 0.4, 3.2], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        {/* Warm ambient */}
        <ambientLight intensity={1.1} color="#FFF8F0" />

        {/* Key light — warm cream from upper-left */}
        <directionalLight
          position={[-2.5, 3, 2]}
          intensity={1.6}
          color="#FFE8D0"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />

        {/* Fill light — soft amber from right */}
        <pointLight position={[2.5, 1, 1]} intensity={0.7} color="#F4B942" />

        {/* Subtle coral rim from behind */}
        <pointLight position={[0, -1, -2]} intensity={0.35} color="#E85D4F" />

        <Suspense fallback={null}>
          <BrainModel isScanning={isScanning} />
          <GroundGlow />
        </Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.6}
          rotateSpeed={0.55}
          dampingFactor={0.08}
          enableDamping
        />
      </Canvas>
    </div>
  )
}
