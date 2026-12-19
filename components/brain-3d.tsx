"use client"

import { Suspense, useRef, useEffect, useState } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useGLTF, OrbitControls, Html } from "@react-three/drei"
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib"
import * as THREE from "three"

// ─── Canonical Explore pose ────────────────────────────────────────────────────
// The map view every Explore session must end at, no matter how the brain was
// rotated, dragged, floated, or resized beforehand.

const EXPLORE_ROTATION_Y = -Math.PI / 2 // clean side profile of the GLB
const EXPLORE_SCALE = 1.104 // default slider scale (0.96) x 1.15 explore boost
const EXPLORE_CAMERA_POS = new THREE.Vector3(0, 0.1, 3.0)
const EXPLORE_TARGET = new THREE.Vector3(0, 0, 0)

// ─── Region hotspots ───────────────────────────────────────────────────────────
// 3D anchors in the brain group's local space (model normalized to 1.0 on its
// longest axis, centered at origin). Because the Html hotspots render inside
// the same group as the mesh, they inherit the group's position, rotation and
// scale — if the brain moves, the dots move with it.

export type BrainHotspotRegion = {
  id: string
  name: string
  shortLabel: string
}

const REGION_ANCHORS: Record<string, [number, number, number]> = {
  // local = (0, screenY, -screenX) for the -PI/2 canonical yaw
  prefrontal: [0, 0.185, -0.282],
  broca: [0, -0.046, -0.25],
  "anterior-cingulate": [0, 0.115, 0.031],
  parietal: [0, 0.346, 0.094],
  visual: [0, 0.115, 0.41],
  hippocampus: [0, -0.139, 0.188],
  amygdala: [0, -0.207, -0.063],
}

function RegionHotspot({
  region,
  anchor,
  selected,
  onSelect,
}: {
  region: BrainHotspotRegion
  anchor: [number, number, number]
  selected: boolean
  onSelect: (id: string, rect: DOMRect) => void
}) {
  // Hovered/focused/selected hotspots get a strictly higher zIndexRange than
  // inactive ones, so the label always paints above every other dot. Each
  // drei <Html> wrapper is its own stacking context — the tooltip can never
  // escape it, so the wrapper itself must be raised.
  const [raised, setRaised] = useState(false)
  const onTop = raised || selected
  const btnRef = useRef<HTMLButtonElement>(null)

  // drei's <Html> only rewrites its wrapper z-index when the camera or object
  // moves, so a dynamic zIndexRange prop is ignored in the settled explore
  // pose. Instead, write the z-index straight onto the wrapper element (the
  // nearest ancestor drei gave a numeric z-index).
  useEffect(() => {
    let node = btnRef.current?.parentElement ?? null
    while (node && getComputedStyle(node).zIndex === "auto") {
      node = node.parentElement
    }
    if (node) node.style.zIndex = onTop ? "1300" : "950"
  }, [onTop])

  return (
    <Html position={anchor} center zIndexRange={[950, 900]}>
      <button
        ref={btnRef}
        type="button"
        data-region-point
        aria-label={`Learn about ${region.name}`}
        aria-pressed={selected}
        className="group"
        onMouseEnter={() => setRaised(true)}
        onMouseLeave={() => setRaised(false)}
        onFocus={() => setRaised(true)}
        onBlur={() => setRaised(false)}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(region.id, (e.currentTarget as HTMLElement).getBoundingClientRect())
        }}
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          width: 30,
          height: 30,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "transparent",
          border: "none",
          padding: 0,
          margin: 0,
          cursor: "pointer",
          pointerEvents: "auto",
          opacity: 1,
          outlineColor: "#667BE3",
        }}
      >
        {/* Outer translucent ring — always visible, no animation dependency */}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "9999px",
            border: selected
              ? "2px solid rgba(15,36,140,0.6)"
              : "2px solid rgba(102,123,227,0.55)",
            background: selected
              ? "rgba(15,36,140,0.16)"
              : "rgba(102,123,227,0.15)",
          }}
        />
        {/* Inner solid dot — visible warm fill, no animation dependency */}
        <span
          aria-hidden="true"
          className="cuelens-point-pulse transition-transform duration-200 group-hover:scale-125 group-focus-visible:scale-125"
          style={{
            display: "block",
            width: 16,
            height: 16,
            borderRadius: "9999px",
            background: selected ? "#0F248C" : "#667BE3",
            border: "2px solid #FAFBFF",
            opacity: 1,
          }}
        />
        {/* Tooltip — region name, shown on hover / keyboard focus */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-max max-w-[170px] -translate-x-1/2 translate-y-1 rounded-lg border px-2.5 py-1.5 text-left opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
          style={{
            background: "rgba(250,251,255,0.97)",
            borderColor: "rgba(15,36,140,0.12)",
            boxShadow: "0 2px 12px rgba(15,36,140,0.12)",
          }}
        >
          <span
            className="block text-[11px] font-semibold leading-tight"
            style={{
              fontFamily: "var(--font-spartan), system-ui, sans-serif",
              color: "var(--color-ink)",
            }}
          >
            {region.name}
          </span>
          <span
            className="block text-[10px] leading-tight"
            style={{
              fontFamily: "var(--font-elms), system-ui, sans-serif",
              color: "#0F248C",
              letterSpacing: "0.06em",
            }}
          >
            {region.shortLabel}
          </span>
        </span>
      </button>
    </Html>
  )
}

// Eases the camera and OrbitControls target back to the canonical side view
// while explore mode is active — this is what makes the pose deterministic
// even after the user has drag-orbited the camera in normal mode.
function ExploreCameraRig({
  exploreMode,
  controlsRef,
}: {
  exploreMode: boolean
  controlsRef: React.RefObject<OrbitControlsImpl | null>
}) {
  const { camera } = useThree()

  useFrame((_, delta) => {
    if (!exploreMode) return
    const ease = Math.min(1, delta * 4)
    camera.position.lerp(EXPLORE_CAMERA_POS, ease)
    const controls = controlsRef.current
    if (controls) {
      controls.target.lerp(EXPLORE_TARGET, ease)
      controls.update()
    }
  })

  return null
}

// ─── Brain mesh ────────────────────────────────────────────────────────────────

function BrainModel({
  isScanning,
  visualScale,
  exploreMode,
  regions,
  selectedId,
  onSelectRegion,
}: {
  isScanning: boolean
  visualScale: number
  exploreMode: boolean
  regions: BrainHotspotRegion[]
  selectedId: string | null
  onSelectRegion: (id: string, rect: DOMRect) => void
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
        color: new THREE.Color("#B8C3F2"),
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
    // Explore mode locks to a fixed canonical scale so the hotspots always
    // match, regardless of the slider value before entering explore.
    const targetScale = exploreMode ? EXPLORE_SCALE : visualScale
    const currentScale = floatRef.current.scale.x
    const scaleEase = Math.min(1, delta * 4)
    floatRef.current.scale.setScalar(
      currentScale + (targetScale - currentScale) * scaleEase,
    )

    if (exploreMode) {
      // Explore: ease to the canonical side-profile pose. The end state is
      // exact and never depends on the pre-explore rotation or float phase.
      const rot = floatRef.current.rotation.y
      const settled =
        Math.round((rot - EXPLORE_ROTATION_Y) / (Math.PI * 2)) * Math.PI * 2 +
        EXPLORE_ROTATION_Y
      const ease = Math.min(1, delta * 4)
      floatRef.current.rotation.y = rot + (settled - rot) * ease
      floatRef.current.rotation.x += (0 - floatRef.current.rotation.x) * ease
      floatRef.current.rotation.z += (0 - floatRef.current.rotation.z) * ease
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
        ;(mesh.material as THREE.MeshStandardMaterial).emissive.set("#667BE3")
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

      {/* 3D-anchored hotspots — inside the same transform as the mesh, so
          they inherit the brain's position, rotation, and scale exactly. */}
      {exploreMode &&
        regions.map((region) => {
          const anchor = REGION_ANCHORS[region.id]
          if (!anchor) return null
          return (
            <RegionHotspot
              key={region.id}
              region={region}
              anchor={anchor}
              selected={selectedId === region.id}
              onSelect={onSelectRegion}
            />
          )
        })}
    </group>
  )
}

// ─── Exported canvas component ─────────────────────────────────────────────────

interface Brain3DProps {
  isScanning?: boolean
  exploreMode?: boolean
  // 0.35–0.85 slider value; mapped to direct group scale
  brainScale?: number
  regions?: BrainHotspotRegion[]
  selectedId?: string | null
  onSelectRegion?: (id: string, rect: DOMRect) => void
}

export function Brain3D({
  isScanning = false,
  exploreMode = false,
  brainScale = 0.48,
  regions = [],
  selectedId = null,
  onSelectRegion = () => {},
}: Brain3DProps) {
  // Map slider range 0.35–0.85 to a strong visual group scale range 0.7–1.7
  // This is a direct 2.4× spread so min vs max is obviously different
  const visualScale = 0.7 + ((brainScale - 0.35) / (0.85 - 0.35)) * (1.7 - 0.7)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)

  return (
    <div
      aria-label="3D brain model, drag to rotate"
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
        <ambientLight intensity={0.55} color="#FAFBFF" />

        {/* Key light — warm cream, raking angle from upper-left */}
        <directionalLight position={[-2.2, 2.8, 1.8]} intensity={2.8} color="#DDE3FA" />

        {/* Secondary key from right */}
        <directionalLight position={[2.0, 1.5, 1.5]} intensity={1.0} color="#EEF1FD" />

        {/* Amber fill from lower-right */}
        <pointLight position={[2.5, -0.5, 1.0]} intensity={0.9} color="#667BE3" />

        {/* Coral rim from behind */}
        <pointLight position={[0.2, 0.4, -2.5]} intensity={0.8} color="#667BE3" />

        {/* Soft top highlight */}
        <pointLight position={[0, 3.5, 0.5]} intensity={0.4} color="#FAFBFF" />

        <Suspense fallback={null}>
          <BrainModel
            isScanning={isScanning}
            visualScale={visualScale}
            exploreMode={exploreMode}
            regions={regions}
            selectedId={selectedId}
            onSelectRegion={onSelectRegion}
          />
        </Suspense>

        <ExploreCameraRig exploreMode={exploreMode} controlsRef={controlsRef} />

        {/* Rotation is locked in explore mode so the side view stays put. */}
        <OrbitControls
          ref={controlsRef}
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
