"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js"

const MODEL = "/models/brain.glb"
const COUNT = 11000
const BG_COUNT = 160

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uAspect;
  uniform float uSize;
  uniform float uMode; // 0 brain, 1 background dust
  attribute vec3 aNormal;
  attribute vec4 aRand;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vAngle;

  // Cheap smooth patches, so color comes in regions rather than per dot.
  float colorField(vec3 p) {
    return sin(p.x * 7.0 + 1.3) * sin(p.y * 6.0 - 0.7) * sin(p.z * 5.0 + 2.1);
  }

  void main() {
    vec3 p = position;
    if (uMode > 0.5) {
      p.y += sin(uTime * 0.12 + aRand.w * 6.2831) * 0.08;
      p.x += cos(uTime * 0.1 + aRand.z * 6.2831) * 0.06;
    } else {
      p += aNormal * sin(uTime * 0.9 + aRand.w * 6.2831) * 0.004;
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;

    // Cursor lens: measured on screen, so it follows what the eye sees.
    vec2 d = clip.xy / clip.w - uMouse;
    d.x *= uAspect;
    float h = uMode > 0.5 ? 0.0 : uHover * smoothstep(0.24, 0.0, length(d));
    vec3 vn = normalize(normalMatrix * aNormal);
    mv.xyz += vn * h * 0.07;
    mv.z += h * 0.12;
    gl_Position = projectionMatrix * mv;

    float facing = vn.z;
    float rim = smoothstep(0.78, 0.12, abs(facing));

    vec3 gold = vec3(1.0, 0.74, 0.18);
    vec3 amber = vec3(1.0, 0.56, 0.16);
    vec3 violet = vec3(0.56, 0.38, 1.0);
    vec3 teal = vec3(0.24, 0.78, 0.86);
    vec3 pink = vec3(0.98, 0.42, 0.78);
    vec3 core = vec3(0.62, 0.6, 0.68);

    float n = colorField(position);
    vec3 accent = mix(gold, amber, aRand.z);
    if (n > 0.32) accent = mix(violet, pink, aRand.z);
    else if (n < -0.4) accent = mix(teal, violet, aRand.z * 0.6);

    // Color patches also show faintly across the face, as in a scan.
    float inner = smoothstep(0.25, 0.75, abs(n)) * 0.45;
    vec3 col = mix(core, accent, max(rim, inner));
    float alpha = mix(0.38, 1.0, rim) * mix(0.45, 1.0, smoothstep(-0.35, 0.25, facing) + rim);
    col = mix(col, vec3(1.0), h * 0.85);
    alpha = min(1.0, alpha + h * 0.6);

    float size = uSize * (0.65 + aRand.y * 0.7) * (1.0 + h * 1.25);
    if (uMode > 0.5) {
      col = mix(gold, violet, aRand.z) * 0.8;
      alpha = 0.25 + aRand.y * 0.3;
      size = uSize * (1.6 + aRand.y * 3.0);
    }
    gl_PointSize = size / -mv.z;
    vColor = col;
    vAlpha = alpha;
    vAngle = aRand.x * 6.2831 + uTime * (aRand.y - 0.5) * 0.4;
  }
`

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vAngle;

  // Signed distance to an equilateral triangle (Inigo Quilez).
  float sdTri(vec2 p, float r) {
    const float k = 1.7320508;
    p.x = abs(p.x) - r;
    p.y = p.y + r / k;
    if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
    p.x -= clamp(p.x, -2.0 * r, 0.0);
    return -length(p) * sign(p.y);
  }

  void main() {
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    uv.y = -uv.y;
    float c = cos(vAngle), s = sin(vAngle);
    uv = mat2(c, -s, s, c) * uv;
    float d = abs(sdTri(uv, 0.58)) - 0.06;
    float a = 1.0 - smoothstep(0.0, 0.09, d);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`

/** Where the brain sits: right of the copy on wide screens, above it on phones. */
function layout(w: number, h: number) {
  if (w < 768) return { cx: w * 0.5, cy: h * 0.29, scale: Math.min(1, (w / h) * 1.2) }
  return { cx: w * 0.64, cy: h * 0.53, scale: 1 }
}

export function ParticleBrain({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    let gl: THREE.WebGLRenderer
    try {
      gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" })
    } catch {
      return
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    gl.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    gl.setClearColor(0x000000, 0)
    el.appendChild(gl.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50)
    camera.position.set(0, 0, 3.4)

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uHover: { value: 0 },
      uAspect: { value: 1 },
      uSize: { value: 30 },
      uMode: { value: 0 },
    }
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const bgMaterial = material.clone()
    bgMaterial.uniforms = { ...uniforms, uMode: { value: 1 } }

    const pivot = new THREE.Group()
    scene.add(pivot)

    // Sparse dust around the brain.
    {
      const pos = new Float32Array(BG_COUNT * 3)
      const rnd = new Float32Array(BG_COUNT * 4)
      for (let i = 0; i < BG_COUNT; i++) {
        pos.set([(Math.random() - 0.5) * 7, (Math.random() - 0.5) * 4, -Math.random() * 3 + 0.4], i * 3)
        rnd.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
      g.setAttribute("aNormal", new THREE.BufferAttribute(new Float32Array(BG_COUNT * 3), 3))
      g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 4))
      scene.add(new THREE.Points(g, bgMaterial))
    }

    let disposed = false
    let brainGeo: THREE.BufferGeometry | null = null
    new GLTFLoader().load(MODEL, (gltf) => {
      if (disposed) return
      let mesh: THREE.Mesh | null = null
      gltf.scene.traverse((o) => {
        if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh
      })
      if (!mesh) return
      const m = mesh as THREE.Mesh
      gltf.scene.updateMatrixWorld(true)
      const geo = m.geometry.clone()
      geo.applyMatrix4(m.matrixWorld)
      geo.computeBoundingBox()
      const box = geo.boundingBox!
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      const k = 1.65 / Math.max(size.x, size.y, size.z)
      geo.translate(-center.x, -center.y, -center.z)
      geo.scale(k, k, k)
      if (!geo.attributes.normal) geo.computeVertexNormals()

      const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build()
      const pos = new Float32Array(COUNT * 3)
      const nor = new Float32Array(COUNT * 3)
      const rnd = new Float32Array(COUNT * 4)
      const p = new THREE.Vector3()
      const n = new THREE.Vector3()
      for (let i = 0; i < COUNT; i++) {
        sampler.sample(p, n)
        // A little depth under the surface so the shell reads as volume.
        p.addScaledVector(n, -Math.random() * 0.03)
        pos.set([p.x, p.y, p.z], i * 3)
        nor.set([n.x, n.y, n.z], i * 3)
        rnd.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
      }
      geo.dispose()
      brainGeo = new THREE.BufferGeometry()
      brainGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3))
      brainGeo.setAttribute("aNormal", new THREE.BufferAttribute(nor, 3))
      brainGeo.setAttribute("aRand", new THREE.BufferAttribute(rnd, 4))
      const points = new THREE.Points(brainGeo, material)
      // Side profile, front of the brain toward the copy, turned a little toward us.
      points.rotation.y = -Math.PI / 2 + 0.55
      points.rotation.x = 0.12
      pivot.add(points)
      el.dataset.ready = "true"
    })

    // Pointer: the lens follows the cursor anywhere over the hero.
    const target = new THREE.Vector2(9, 9)
    let hoverTarget = 0
    const zone = el.parentElement ?? el
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      target.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1))
      if (uniforms.uMouse.value.x > 5) uniforms.uMouse.value.copy(target)
      hoverTarget = 1
    }
    const onLeave = () => {
      hoverTarget = 0
    }
    zone.addEventListener("pointermove", onMove)
    zone.addEventListener("pointerleave", onLeave)

    let w = 0
    let h = 0
    const resize = () => {
      w = el.clientWidth
      h = el.clientHeight
      gl.setSize(w, h, false)
      gl.domElement.style.width = "100%"
      gl.domElement.style.height = "100%"
      camera.aspect = w / h
      const L = layout(w, h)
      camera.setViewOffset(w, h, w / 2 - L.cx, h / 2 - L.cy, w, h)
      camera.updateProjectionMatrix()
      pivot.scale.setScalar(L.scale)
      uniforms.uAspect.value = w / h
      uniforms.uSize.value = Math.min(h, 1100) * 0.05 * L.scale * gl.getPixelRatio()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    // Only draw while the hero is on screen.
    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(el)

    const clock = new THREE.Clock()
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const t = clock.getElapsedTime()
      uniforms.uTime.value = still ? 0 : t
      uniforms.uMouse.value.lerp(target, 0.14)
      uniforms.uHover.value += (hoverTarget - uniforms.uHover.value) * 0.08
      const mx = uniforms.uHover.value * Math.max(-1, Math.min(1, uniforms.uMouse.value.x))
      const my = uniforms.uHover.value * Math.max(-1, Math.min(1, uniforms.uMouse.value.y))
      pivot.rotation.y = (still ? 0 : Math.sin(t * 0.18) * 0.14) + mx * 0.08
      pivot.rotation.x = -my * 0.05
      gl.render(scene, camera)
    }
    tick()

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      zone.removeEventListener("pointermove", onMove)
      zone.removeEventListener("pointerleave", onLeave)
      brainGeo?.dispose()
      material.dispose()
      bgMaterial.dispose()
      gl.dispose()
      gl.domElement.remove()
    }
  }, [])

  return <div ref={host} className={className} aria-hidden="true" />
}
