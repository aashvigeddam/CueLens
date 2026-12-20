"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import {
  BRAIN_REGIONS,
  CAMERA_DISTANCE,
  CAMERA_FOV,
  VIEW_HEIGHT_UNITS,
  closeupTarget,
} from "@/lib/brain";

const MODEL = "/models/brain.glb";

// Sampled from the brain in the hero video so the hand-off reads as one object.
const BRAIN_RED = "#E87AB0";
const BRAIN_GLOW = "#7A2456";

function Hotspot({
  anchor,
  name,
  selected,
  onSelect,
}: {
  anchor: [number, number, number];
  name: string;
  selected: boolean;
  onSelect: (rect: DOMRect) => void;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const probe = useRef<THREE.Group>(null);
  const world = useMemo(() => new THREE.Vector3(), []);
  const center = useMemo(() => new THREE.Vector3(), []);
  const view = useMemo(() => new THREE.Vector3(), []);
  // Fade points on the far side of the brain, so a point never reads as
  // being where it is not.
  useFrame(({ camera }) => {
    const g = probe.current;
    const b = btn.current;
    if (!g || !b || !g.parent) return;
    g.getWorldPosition(world);
    g.parent.getWorldPosition(center);
    view.copy(camera.position).sub(center).normalize();
    const behind = world.sub(center).dot(view) < -0.02;
    if (b.classList.contains("is-behind") !== behind)
      b.classList.toggle("is-behind", behind);
  });
  return (
    <group ref={probe} position={anchor}>
      <Html center zIndexRange={[40, 10]}>
        <button
          ref={btn}
          type="button"
          className="brain-dot"
          aria-label={name}
          aria-pressed={selected}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(e.currentTarget.getBoundingClientRect());
          }}
        >
          <span className="brain-dot-core" aria-hidden="true" />
          <span className="brain-dot-label" aria-hidden="true">
            {name}
          </span>
        </button>
      </Html>
    </group>
  );
}

/** Shifts the camera's view so the orbit center lands on the close-up target,
    the same spot the zoomed video put the brain. Orbiting still turns the
    brain about its own center. */
function ViewOffset() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    const { width: W, height: H } = size;
    const t = closeupTarget(W, H);
    camera.setViewOffset(W, H, W / 2 - t.cx, H / 2 - t.cy, W, H);
    camera.updateProjectionMatrix();
    return () => camera.clearViewOffset();
  }, [camera, size]);
  return null;
}

function Brain({
  yaw,
  selectedId,
  onSelect,
  onReady,
}: {
  yaw: number;
  selectedId: string | null;
  onSelect: (id: string, rect: DOMRect) => void;
  onReady: () => void;
}) {
  const { scene } = useGLTF(MODEL);
  const size = useThree((s) => s.size);

  // Center, normalize to 1 unit on the longest axis, and re-material once.
  const { model, heightRatio } = useMemo(() => {
    const root = scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    const dims = box.getSize(new THREE.Vector3());
    const longest = Math.max(dims.x, dims.y, dims.z);
    const k = 1 / longest;
    root.scale.setScalar(k);
    root.position.copy(center.multiplyScalar(-k));
    root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as THREE.MeshStandardMaterial;
      mesh.material = new THREE.MeshStandardMaterial({
        color: BRAIN_RED,
        emissive: BRAIN_GLOW,
        emissiveIntensity: 0.5,
        roughness: 0.38,
        metalness: 0,
        normalMap: src.normalMap ?? null,
        normalScale: src.normalScale
          ? src.normalScale.clone()
          : new THREE.Vector2(1.4, 1.4),
        aoMap: src.aoMap ?? null,
      });
    });
    return { model: root, heightRatio: dims.y / longest };
  }, [scene]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  // Height does not change as the brain turns about its vertical axis, so
  // matching it matches the video brain at any angle.
  const target = closeupTarget(size.width, size.height);
  const scale =
    (target.height * VIEW_HEIGHT_UNITS) / (heightRatio * size.height);

  return (
    <group scale={scale} rotation={[0, yaw, 0]}>
      <primitive object={model} />
      {BRAIN_REGIONS.map((r) => (
        <Hotspot
          key={r.id}
          anchor={r.anchor}
          name={r.name}
          selected={selectedId === r.id}
          onSelect={(rect) => onSelect(r.id, rect)}
        />
      ))}
    </group>
  );
}

export function BrainStage({
  yaw,
  selectedId,
  onSelect,
  onTurn,
  onReady,
}: {
  yaw: number;
  selectedId: string | null;
  onSelect: (id: string, rect: DOMRect) => void;
  onTurn: () => void;
  onReady: () => void;
}) {
  const ready = useRef(false);
  const handleReady = useMemo(
    () => () => {
      if (ready.current) return;
      ready.current = true;
      // Wait a frame so the first render is on screen before the hand-off.
      requestAnimationFrame(() => onReady());
    },
    [onReady],
  );

  return (
    <Canvas
      camera={{ position: [0, 0, CAMERA_DISTANCE], fov: CAMERA_FOV }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
      style={{ background: "transparent", touchAction: "none", cursor: "grab" }}
    >
      <ViewOffset />
      <ambientLight intensity={0.5} color="#FFE9EE" />
      <directionalLight
        position={[-2.4, 2.6, 2]}
        intensity={2.4}
        color="#FFFFFF"
      />
      <directionalLight
        position={[2.2, 0.6, 1.6]}
        intensity={0.9}
        color="#C8D2FF"
      />
      <pointLight position={[0, 0.6, -2.6]} intensity={2.2} color="#FF7A96" />
      <pointLight position={[0, -2.2, 1]} intensity={0.6} color="#667BE3" />

      <Suspense fallback={null}>
        <Brain
          yaw={yaw}
          selectedId={selectedId}
          onSelect={onSelect}
          onReady={handleReady}
        />
      </Suspense>

      <OrbitControls
        target={[0, 0, 0]}
        enablePan={false}
        enableZoom
        minDistance={2.2}
        maxDistance={4.2}
        rotateSpeed={0.6}
        zoomSpeed={0.6}
        enableDamping
        dampingFactor={0.08}
        onStart={onTurn}
      />
    </Canvas>
  );
}

export function preloadBrain() {
  useGLTF.preload(MODEL);
}
