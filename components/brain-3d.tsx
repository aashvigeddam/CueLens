"use client"

import { Suspense, useRef, useEffect } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { useGLTF, OrbitControls } from "@react-three/drei"
import * as THREE from "three"

// ─── Brain mesh ────────────────────────────────────────────────────────────────

function BrainModel({
  isScanning,
  visualScale,
  exploreMode,
}: {
  isScanning: boolean
  visualScale: number
  exploreMode: boolean
}) {
  const { scene } = useGLTF("/models/brain.glb")
  const floatRef = useRef<THREE.Group>(null)
  const scanPhase = useRef(0)
  const centeredRef = useRef(false)

  useEffect(() => {
    if (centeredRef.current) return
    centeredRef.current = true

    // Center model at origin
    const box = new THREE.Box3().setFromObject(scene)
    const center = new THREE.Vector3()
    const size = new THREE.Vector3()
    box.getCenter(center)
    box.getSize(size)
    scene.position.sub(center)

    // Normalize to 1.0 on longest axis — scale is applied by the group instead
    const maxDim = Math.max(size.x, size.y, size.z)
    scene.scale.setScalar(1.0 / maxDim)

    // Re-material: warm pink/coral, preserving the GLB normal map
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

    // Apply visual scale to outer group — this is how the slider changes size.
    // Explore mode shows the brain ~15% larger; eased so it never snaps.
    const targetScale = visualScale * (exploreMode ? 1.15 : 1)
    const currentScale = floatRef.current.scale.x
    const scaleEase = Math.min(1, delta * 4)
    floatRef.current.scale.setScalar(
      currentScale + (targetScale - currentScale) * scaleEase,
    )

    if (exploreMode) {
      // Explore: ease to a stable side-profile view (nearest equivalent of the
      // map angle) and a still, centered position so overlay dots stay aligned.
      const MAP_ANGLE = -Math.PI / 2 // side profile of the GLB
      const rot = floatRef.current.rotation.y
      const settled =
        Math.round((rot - MAP_ANGLE) / (Math.PI * 2)) * Math.PI * 2 + MAP_ANGLE
      const ease = Math.min(1, delta * 4)
      floatRef.current.rotation.y = rot + (settled - rot) * ease
      floatRef.current.position.y += (0 - floatRef.current.position.y) * ease
    } else {
      // Float: gentle sine around the origin — keeping the group centered on the
      // OrbitControls target makes the brain project predictably to canvas center
      floatRef.current.position.y = Math.sin(Date.now() * 0.00085) * 0.06

      // Auto-rotate
      floatRef.current.rotation.y += delta * 0.22
    }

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
  // 0.35–0.85 slider value; mapped to direct group scale
  brainScale?: number
}

export function Brain3D({
  isScanning = false,
  exploreMode = false,
  brainScale = 0.48,
}: Brain3DProps) {
  // Map slider range 0.35–0.85 to a strong visual group scale range 0.7–1.7
  // This is a direct 2.4× spread so min vs max is obviously different
  const visualScale = 0.7 + ((brainScale - 0.35) / (0.85 - 0.35)) * (1.7 - 0.7)

  return (
    <div
      aria-label="3D brain model — drag to rotate"
      role="img"
      style={{
        width: "100%",
        height: exploreMode ? 400 : 360,
        transition: "height 0.4s ease",
        cursor: "grab",
      }}
    >
      {/* Camera is FIXED — zoom is achieved by scaling the model group, not moving camera */}
      <Canvas
        camera={{ position: [0, 0.1, 3.0], fov: 46 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        {/* Low ambient to keep normal-map contrast sharp */}
        <ambientLight intensity={0.55} color="#FFF4EC" />

        {/* Key light — warm cream, raking angle from upper-left */}
        <directionalLight position={[-2.2, 2.8, 1.8]} intensity={2.8} color="#FFE0C0" />

        {/* Secondary key from right */}
        <directionalLight position={[2.0, 1.5, 1.5]} intensity={1.0} color="#FFF0E0" />

        {/* Amber fill from lower-right */}
        <pointLight position={[2.5, -0.5, 1.0]} intensity={0.9} color="#F4B942" />

        {/* Coral rim from behind */}
        <pointLight position={[0.2, 0.4, -2.5]} intensity={0.8} color="#E85D4F" />

        {/* Soft top highlight */}
        <pointLight position={[0, 3.5, 0.5]} intensity={0.4} color="#FFF8F0" />

        <Suspense fallback={null}>
          <BrainModel
            isScanning={isScanning}
            visualScale={visualScale}
            exploreMode={exploreMode}
          />
        </Suspense>

        {/* Target matches float y so drag-orbit pivots around the brain.
            Rotation is locked in explore mode so overlay dots stay aligned. */}
        <OrbitControls
          target={[0, 0, 0]}
          enableRotate={!exploreMode}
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
