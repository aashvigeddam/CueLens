"use client"

import { Suspense, useEffect, useMemo, useRef } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { useGLTF, OrbitControls, Html } from "@react-three/drei"
import * as THREE from "three"
import { BRAIN_REGIONS, CAMERA_DISTANCE, CAMERA_FOV, scaleForWidth } from "@/lib/brain"

const MODEL = "/models/brain.glb"

// Red to match the brain in the hero video, so the crossfade reads as one object.
const BRAIN_RED = "#D9304F"
const BRAIN_GLOW = "#6E0A22"

function Hotspot({
  anchor,
  name,
  selected,
  onSelect,
}: {
  anchor: [number, number, number]
  name: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <Html position={anchor} center zIndexRange={[40, 10]}>
      <button
        type="button"
        className="brain-dot"
        aria-label={name}
        aria-pressed={selected}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          onSelect()
        }}
      >
        <span className="brain-dot-core" aria-hidden="true" />
        <span className="brain-dot-label" aria-hidden="true">
          {name}
        </span>
      </button>
    </Html>
  )
}

function Brain({
  selectedId,
  onSelect,
  onReady,
}: {
  selectedId: string | null
  onSelect: (id: string) => void
  onReady: () => void
}) {
  const { scene } = useGLTF(MODEL)
  const size = useThree((s) => s.size)

  // Center, normalize to 1 unit on the longest axis, and re-material once.
  const model = useMemo(() => {
    const root = scene.clone(true)
    const box = new THREE.Box3().setFromObject(root)
    const center = box.getCenter(new THREE.Vector3())
    const dims = box.getSize(new THREE.Vector3())
    const k = 1 / Math.max(dims.x, dims.y, dims.z)
    root.scale.setScalar(k)
    root.position.copy(center.multiplyScalar(-k))
    root.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh) return
      const src = mesh.material as THREE.MeshStandardMaterial
      mesh.material = new THREE.MeshStandardMaterial({
        color: BRAIN_RED,
        emissive: BRAIN_GLOW,
        emissiveIntensity: 0.55,
        roughness: 0.42,
        metalness: 0,
        normalMap: src.normalMap ?? null,
        normalScale: src.normalScale ? src.normalScale.clone() : new THREE.Vector2(1.4, 1.4),
        aoMap: src.aoMap ?? null,
      })
    })
    return root
  }, [scene])

  useEffect(() => {
    onReady()
  }, [onReady])

  const width = Math.min(size.width * 0.72, size.height * 0.95)
  const scale = scaleForWidth(width, size.height)

  return (
    // +PI/2 yaw: side profile with the front of the brain to the right, the way
    // the head in the hero video mostly faces.
    <group scale={scale} rotation={[0, Math.PI / 2, 0]}>
      <primitive object={model} />
      {BRAIN_REGIONS.map((r) => (
        <Hotspot
          key={r.id}
          anchor={r.anchor}
          name={r.name}
          selected={selectedId === r.id}
          onSelect={() => onSelect(r.id)}
        />
      ))}
    </group>
  )
}

export function BrainStage({
  selectedId,
  onSelect,
  onReady,
}: {
  selectedId: string | null
  onSelect: (id: string) => void
  onReady: () => void
}) {
  const ready = useRef(false)
  const handleReady = useMemo(
    () => () => {
      if (ready.current) return
      ready.current = true
      // Wait one frame so the first render is on screen before the crossfade.
      requestAnimationFrame(() => onReady())
    },
    [onReady],
  )

  return (
    <Canvas
      camera={{ position: [0, 0, CAMERA_DISTANCE], fov: CAMERA_FOV }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
      style={{ background: "transparent", touchAction: "none", cursor: "grab" }}
    >
      <ambientLight intensity={0.45} color="#FFE9EE" />
      <directionalLight position={[-2.4, 2.6, 2]} intensity={2.4} color="#FFFFFF" />
      <directionalLight position={[2.2, 0.6, 1.6]} intensity={0.9} color="#C8D2FF" />
      <pointLight position={[0, 0.6, -2.6]} intensity={2.2} color="#FF7A96" />
      <pointLight position={[0, -2.2, 1]} intensity={0.6} color="#667BE3" />

      <Suspense fallback={null}>
        <Brain selectedId={selectedId} onSelect={onSelect} onReady={handleReady} />
      </Suspense>

      <OrbitControls
        target={[0, 0, 0]}
        enablePan={false}
        enableZoom
        minDistance={1.9}
        maxDistance={4.6}
        rotateSpeed={0.6}
        zoomSpeed={0.6}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  )
}

export function preloadBrain() {
  useGLTF.preload(MODEL)
}
