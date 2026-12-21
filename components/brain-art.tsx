"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

// The design image is 1376 × 768. For the cursor effect it is cut into small
// tiles, about one triangle each.
const IMG_W = 1376
const IMG_H = 768
const CELL = 14
// How far the cursor's reach goes, in image pixels.
const R = 120

const vertex = /* glsl */ `
  uniform sampler2D uDepth;
  uniform vec2 uTurn;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    // The brain is a dome: nearer parts slide further as it turns.
    float d = texture2D(uDepth, uv).r;
    vec3 p = position;
    p.xy += d * uTurn;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(uMap, vUv);
  }
`

/** The hero brain: the design's own image, given depth so it turns toward
 *  the cursor and sways on its own. Under the cursor the triangles grow, go
 *  pale and are pushed outward, and settle back as soon as it moves on. */
export function BrainArt({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const box = wrap.current
    const pic = img.current
    if (!box || !pic) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let gl: THREE.WebGLRenderer
    try {
      gl = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }
    gl.setClearColor(0x000000, 0)
    box.appendChild(gl.domElement)

    // The picture as it should look this frame: the image plus any stirred
    // triangles. It is the texture of a plane.
    const comp = document.createElement("canvas")
    comp.width = IMG_W
    comp.height = IMG_H
    const ctx = comp.getContext("2d")
    if (!ctx) return
    const texture = new THREE.CanvasTexture(comp)
    // Pass the pixels straight through, untouched.
    texture.colorSpace = THREE.NoColorSpace
    texture.minFilter = THREE.LinearFilter
    texture.generateMipmaps = false

    const depth = new THREE.TextureLoader().load("/hero/brain-depth.png")
    const uniforms = {
      uMap: { value: texture },
      uDepth: { value: depth },
      uTurn: { value: new THREE.Vector2(0, 0) },
    }
    const aspect = IMG_W / IMG_H
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(aspect, 1, 240, 134),
      new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true }),
    )
    const scene = new THREE.Scene()
    scene.add(plane)
    const camera = new THREE.OrthographicCamera(-aspect / 2, aspect / 2, 0.5, -0.5, -1, 1)

    // Layers for stirring, loaded on the first pointer move: the image with
    // the triangles taken out (what a moved triangle leaves behind), the
    // triangles alone, and the triangles alone in pale cream.
    const load = (src: string) => {
      const i = new Image()
      i.src = src
      return i
    }
    let layers: { plate: HTMLImageElement; fg: HTMLImageElement; pale: HTMLImageElement } | null = null
    const layersReady = () =>
      !!layers && layers.plate.complete && layers.fg.complete && layers.pale.complete && layers.fg.naturalWidth > 0

    // Tiles that hold something worth moving (skip the empty background).
    let tiles: { x: number; y: number; jx: number; jy: number; rot: number; s: number }[] = []
    const findTiles = () => {
      if (tiles.length || !pic.naturalWidth) return
      const cols = Math.ceil(IMG_W / CELL)
      const rows = Math.ceil(IMG_H / CELL)
      const c = document.createElement("canvas")
      c.width = cols
      c.height = rows
      const t = c.getContext("2d", { willReadFrequently: true })
      if (!t) return
      t.drawImage(pic, 0, 0, cols, rows)
      const d = t.getImageData(0, 0, cols, rows).data
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = (j * cols + i) * 4
          if (d[k] + d[k + 1] + d[k + 2] < 60) continue
          tiles.push({
            x: i * CELL,
            y: j * CELL,
            jx: Math.random() - 0.5,
            jy: Math.random() - 0.5,
            rot: (Math.random() - 0.5) * 0.9,
            s: 0,
          })
        }
      }
    }

    // Pointer, in image pixels and as -1..1 across the hero.
    const pointer = { x: 0, y: 0, nx: 0, ny: 0, inside: false }
    let stirring = false
    let dirty = true

    const paint = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
      ctx.clearRect(0, 0, IMG_W, IMG_H)
      if (pic.complete && pic.naturalWidth) ctx.drawImage(pic, 0, 0, IMG_W, IMG_H)
      if (!layers || !layersReady()) return

      let any = false
      for (const tile of tiles) {
        let target = 0
        if (pointer.inside) {
          const dx = tile.x + CELL / 2 - pointer.x
          const dy = tile.y + CELL / 2 - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist < R) target = 1 - dist / R
        }
        // Rise quickly, and settle almost as quickly: no trail.
        tile.s += (target - tile.s) * (target > tile.s ? 0.3 : 0.22)
        if (tile.s < 0.004) tile.s = 0
        if (tile.s) any = true
      }
      stirring = any
      if (!any) return

      const { plate, fg, pale } = layers
      // Clear the patch under the cursor back to the background...
      if (pointer.inside) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, R)
        g.addColorStop(0, "rgba(0,0,0,0.8)")
        g.addColorStop(0.6, "rgba(0,0,0,0.5)")
        g.addColorStop(1, "rgba(0,0,0,0)")
        ctx.save()
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, R, 0, Math.PI * 2)
        ctx.clip()
        ctx.fillStyle = g
        ctx.globalCompositeOperation = "destination-out"
        ctx.fillRect(pointer.x - R, pointer.y - R, R * 2, R * 2)
        ctx.globalCompositeOperation = "destination-over"
        ctx.drawImage(plate, 0, 0, IMG_W, IMG_H)
        ctx.restore()
      }

      // ...and draw its triangles again, larger, paler and pushed outward.
      ctx.globalCompositeOperation = "lighter"
      for (const tile of tiles) {
        const s = Math.min(1, tile.s)
        if (!s) continue
        const cx = tile.x + CELL / 2
        const cy = tile.y + CELL / 2
        const dx = cx - pointer.x
        const dy = cy - pointer.y
        const len = Math.hypot(dx, dy) || 1
        const ux = dx / len + tile.jx * 0.7
        const uy = dy / len + tile.jy * 0.7
        const push = s * 20
        const scale = 1 + s * 1.25
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.translate(cx + ux * push, cy + uy * push)
        ctx.rotate(tile.rot * s)
        ctx.scale(scale, scale)
        ctx.globalAlpha = Math.max(0, 1 - s * 1.6) * s * 1.6
        ctx.drawImage(fg, tile.x, tile.y, CELL, CELL, -CELL / 2, -CELL / 2, CELL, CELL)
        ctx.globalAlpha = Math.min(0.72, s * 1.3) * Math.min(1, s * 1.6)
        ctx.drawImage(pale, tile.x, tile.y, CELL, CELL, -CELL / 2, -CELL / 2, CELL, CELL)
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
    }

    const resize = () => {
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      gl.setSize(box.clientWidth, box.clientHeight, false)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(box)

    const zone = box.parentElement ?? box
    const onMove = (e: PointerEvent) => {
      if (!layers) layers = { plate: load("/hero/brain-bg.webp"), fg: load("/hero/brain-fg.webp"), pale: load("/hero/brain-fg-pale.webp") }
      findTiles()
      const r = box.getBoundingClientRect()
      pointer.x = ((e.clientX - r.left) / r.width) * IMG_W
      pointer.y = ((e.clientY - r.top) / r.height) * IMG_H
      const z = zone.getBoundingClientRect()
      pointer.nx = ((e.clientX - z.left) / z.width) * 2 - 1
      pointer.ny = ((e.clientY - z.top) / z.height) * 2 - 1
      pointer.inside = true
    }
    const onLeave = () => {
      pointer.inside = false
    }
    zone.addEventListener("pointermove", onMove)
    zone.addEventListener("pointerdown", onMove)
    zone.addEventListener("pointerleave", onLeave)

    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(box)

    // Turn: toward the cursor while it is over the hero, otherwise a slow
    // sway. The values are how far the nearest point of the dome slides.
    const turn = new THREE.Vector2()
    const clock = new THREE.Clock()
    let raf = 0
    let started = false
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const t = clock.getElapsedTime()
      const tx = pointer.inside ? -pointer.nx * 0.075 : Math.sin(t * 0.35) * 0.045
      const ty = pointer.inside ? pointer.ny * 0.045 : Math.sin(t * 0.23 + 1) * 0.02
      turn.x += (tx - turn.x) * 0.05
      turn.y += (ty - turn.y) * 0.05
      uniforms.uTurn.value.copy(turn)

      if (dirty || stirring || pointer.inside) {
        paint()
        texture.needsUpdate = true
        dirty = false
      }
      gl.render(scene, camera)
      if (!box.dataset.ready && depth.image) box.dataset.ready = "true"
    }
    const start = () => {
      if (started) return
      started = true
      tick()
    }
    if (pic.complete && pic.naturalWidth) start()
    else pic.addEventListener("load", start, { once: true })

    return () => {
      cancelAnimationFrame(raf)
      pic.removeEventListener("load", start)
      ro.disconnect()
      io.disconnect()
      zone.removeEventListener("pointermove", onMove)
      zone.removeEventListener("pointerdown", onMove)
      zone.removeEventListener("pointerleave", onLeave)
      plane.geometry.dispose()
      ;(plane.material as THREE.ShaderMaterial).dispose()
      texture.dispose()
      depth.dispose()
      gl.dispose()
      gl.domElement.remove()
      delete box.dataset.ready
      tiles = []
    }
  }, [])

  return (
    <div ref={wrap} className={className} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src="/hero/brain.webp" alt="" width={IMG_W} height={IMG_H} decoding="async" fetchPriority="high" />
    </div>
  )
}
