"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

// ~4,800 points spread evenly over the brain model's surface (each at least
// 0.03 units from its neighbours), with their surface normals:
// x y z nx ny nz as float32. Built offline from /models/brain.glb.
const POINTS = "/models/brain-points.bin"

const vertex = /* glsl */ `
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uAspect;
  uniform float uSize;
  uniform float uGlowPass;
  attribute vec3 iPos;
  attribute vec3 iNor;
  attribute vec4 iRand;
  attribute float aInner;
  varying vec3 vColor;
  varying float vAlpha;
  varying vec2 vUv;

  float colorField(vec3 p) {
    return sin(p.x * 6.0 + 1.3) * sin(p.y * 5.0 - 0.7) * sin(p.z * 4.0 + 2.1);
  }

  void main() {
    vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
    vec4 clip = projectionMatrix * mv;
    float vy = mv.y;

    // Cursor lens, measured on screen.
    vec2 d = clip.xy / clip.w - uMouse;
    d.x *= uAspect;
    float h = uHover * smoothstep(0.22, 0.0, length(d));

    vec3 vn = normalize(normalMatrix * iNor);
    float g = 1.0 - abs(vn.z) + colorField(iPos) * 0.16;
    float rim = smoothstep(0.3, 0.55, g);

    // Each triangle lies on the surface, turned a little toward the viewer.
    vec3 nn = normalize(mix(vn, vec3(0.0, 0.0, 1.0), 0.2 + h * 0.5));
    vec3 b = normalize(vec3(0.0, 1.0, 0.0) - nn * nn.y);
    vec3 t = cross(b, nn);
    float a = (iRand.x - 0.5) * 0.7;
    vec2 q = position.xy;
    // Outlines in the middle, nearly solid at the rim.
    if (uGlowPass < 0.5) q *= mix(1.0, mix(0.45, 0.25, rim), aInner);
    q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
    vUv = position.xy;

    float size = uSize * (0.85 + iRand.y * 0.3) * (1.0 + h * 1.3) * (uGlowPass > 0.5 ? 5.0 : 1.0);
    mv.xyz += vn * h * 0.08;
    mv.xyz += (t * q.x + b * q.y) * size;
    gl_Position = projectionMatrix * mv;

    // Grey-white surface with gold patches, a gold underside and a gold rim;
    // violet, pink and teal run through the rim and pool in a few patches.
    float F = colorField(iPos * 2.2 + 1.0);
    float F2 = colorField(iPos * 3.52 + 4.0);
    vec3 white = vec3(0.82, 0.79, 0.82);
    vec3 teal = vec3(0.3, 0.78, 0.78);
    vec3 violet = vec3(0.55, 0.33, 1.0);
    vec3 pink = vec3(0.95, 0.42, 0.72);
    vec3 gold = vec3(1.0, 0.76, 0.22);
    vec3 tint = F2 > 0.25 ? pink : (F2 < -0.3 ? teal : violet);
    float gp = max(max(smoothstep(0.4, 0.52, F), rim), smoothstep(-0.25, -0.4, vy));
    float tp = smoothstep(-0.4, -0.52, F) * (1.0 - gp) * mix(0.3, 1.0, smoothstep(0.15, 0.45, g));
    vec3 col = mix(white, tint, tp);
    col = mix(col, gold, gp);
    col = mix(col, tint, rim * smoothstep(0.1, 0.45, abs(F2)) * 0.6);

    float alpha = mix(0.62, 1.0, gp) * 1.2 * mix(1.0, 0.75, tp);
    alpha *= vn.z < -0.1 ? 0.4 : 1.0;
    col = mix(col, vec3(1.0), h * 0.85);
    alpha = min(1.0, alpha + h * 0.5);

    if (uGlowPass > 0.5) {
      alpha = tp * (vn.z < -0.1 ? 0.3 : 1.0);
      col = tint;
    }
    vColor = col;
    vAlpha = alpha;
  }
`

const fragment = /* glsl */ `
  uniform float uGlowPass;
  varying vec3 vColor;
  varying float vAlpha;
  varying vec2 vUv;
  void main() {
    if (uGlowPass > 0.5) {
      // Soft colour haze behind the tinted patches.
      float r = length(vUv);
      gl_FragColor = vec4(vColor, pow(max(0.0, 1.0 - r), 2.0) * vAlpha * 0.12);
      return;
    }
    gl_FragColor = vec4(vColor, vAlpha);
  }
`

/** A triangle outline, apex up, circumradius 1. Inner corners carry aInner = 1
 *  so the shader can set the line thickness. */
function outlineTriangle() {
  const pos: number[] = []
  const inner: number[] = []
  const corner = (k: number) => {
    const ang = Math.PI / 2 + (k * Math.PI * 2) / 3
    return [Math.cos(ang), Math.sin(ang), 0]
  }
  for (let k = 0; k < 3; k++) {
    const c0 = corner(k)
    const c1 = corner(k + 1)
    pos.push(...c0, ...c1, ...c1, ...c0, ...c1, ...c0)
    inner.push(0, 0, 1, 0, 1, 1)
  }
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute("aInner", new THREE.Float32BufferAttribute(inner, 1))
  return g
}

function glowQuad() {
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setAttribute("aInner", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 1))
  return g
}

/** Where the brain sits: right of the copy on wide screens, above it on phones. */
function layout(w: number, h: number) {
  if (w < 768) return { cx: w * 0.5, cy: h * 0.29, scale: Math.min(1, (w / h) * 1.05) }
  return { cx: w * 0.69, cy: h * 0.5, scale: 1.04 }
}

export function ParticleBrain({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    let gl: THREE.WebGLRenderer
    try {
      gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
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
      uMouse: { value: new THREE.Vector2(9, 9) },
      uHover: { value: 0 },
      uAspect: { value: 1 },
      uSize: { value: 0.016 },
    }
    const makeMaterial = (glowPass: number) =>
      new THREE.ShaderMaterial({
        uniforms: { ...uniforms, uGlowPass: { value: glowPass } },
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      })
    const materials = [makeMaterial(1), makeMaterial(0)]

    const pivot = new THREE.Group()
    scene.add(pivot)

    let disposed = false
    const geos: THREE.InstancedBufferGeometry[] = []
    fetch(POINTS)
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        if (disposed) return
        const f = new Float32Array(buf)
        const n = f.length / 6
        const pos = new Float32Array(n * 3)
        const nor = new Float32Array(n * 3)
        const rnd = new Float32Array(n * 4)
        for (let i = 0; i < n; i++) {
          pos.set(f.subarray(i * 6, i * 6 + 3), i * 3)
          nor.set(f.subarray(i * 6 + 3, i * 6 + 6), i * 3)
          rnd.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4)
        }
        // Haze first, triangles on top.
        ;[glowQuad(), outlineTriangle()].forEach((geo, i) => {
          geo.instanceCount = n
          geo.setAttribute("iPos", new THREE.InstancedBufferAttribute(pos, 3))
          geo.setAttribute("iNor", new THREE.InstancedBufferAttribute(nor, 3))
          geo.setAttribute("iRand", new THREE.InstancedBufferAttribute(rnd, 4))
          geos.push(geo)
          const mesh = new THREE.Mesh(geo, materials[i])
          mesh.frustumCulled = false
          // Three-quarter view from the front left and a little above.
          mesh.rotation.order = "YXZ"
          mesh.rotation.y = -Math.PI / 2 + 0.9
          mesh.rotation.x = 0.55
          pivot.add(mesh)
        })
        el.dataset.ready = "true"
      })
      .catch(() => {})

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
    zone.addEventListener("pointerdown", onMove)
    zone.addEventListener("pointerleave", onLeave)

    const resize = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      gl.setSize(w, h, false)
      gl.domElement.style.width = "100%"
      gl.domElement.style.height = "100%"
      camera.aspect = w / h
      const L = layout(w, h)
      camera.setViewOffset(w, h, w / 2 - L.cx, h / 2 - L.cy, w, h)
      camera.updateProjectionMatrix()
      pivot.scale.setScalar(L.scale)
      uniforms.uAspect.value = w / h
      uniforms.uSize.value = 0.016 * L.scale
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
      uniforms.uMouse.value.lerp(target, 0.14)
      uniforms.uHover.value += (hoverTarget - uniforms.uHover.value) * 0.08
      pivot.rotation.y = still ? 0 : Math.sin(t * 0.18) * 0.1
      gl.render(scene, camera)
    }
    tick()

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      zone.removeEventListener("pointermove", onMove)
      zone.removeEventListener("pointerdown", onMove)
      zone.removeEventListener("pointerleave", onLeave)
      geos.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      gl.dispose()
      gl.domElement.remove()
    }
  }, [])

  return <div ref={host} className={className} aria-hidden="true" />
}
