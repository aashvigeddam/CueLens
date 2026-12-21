"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

// Both design images are drawn at 1376 × 768. For the triangle effects they
// are cut into small tiles, about one triangle each.
const IMG_W = 1376
const IMG_H = 768
const CELL = 14
// How far the cursor's reach goes, in image pixels.
const R = 120
// Where the brain's centre sits across each image (0..1).
const SIDE_CX = 922 / IMG_W
const FRONT_CX = 581 / IMG_W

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

// Added on top of each other, so the side and front views cross over
// without the dark gap a plain fade would leave.
const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    // Feather the picture's own edges, which show once a view has moved.
    float edge = smoothstep(0.0, 0.07, vUv.x) * smoothstep(1.0, 0.93, vUv.x)
      * smoothstep(0.0, 0.1, vUv.y) * smoothstep(1.0, 0.9, vUv.y);
    gl_FragColor = vec4(texture2D(uMap, vUv).rgb * uOpacity * edge, 1.0);
  }
`

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

type Tile = { x: number; y: number; jx: number; jy: number; rot: number; s: number; color: string }
// One triangle of the turn: where it sits in the side view (sx, sy) and in
// the front view (fx, fy), image pixels at each tile's centre, with the depth
// under each spot so it can follow the brain's sway. A ghost end has no
// triangle there; it fades in or out at that end.
type Part = {
  sx: number; sy: number; sd: number; fx: number; fy: number; fd: number
  stx: number; sty: number; ftx: number; fty: number
  sGhost: boolean; fGhost: boolean; delay: number; arc: number; lift: number
}
type Mote = Tile & { dx: number; dy: number; delay: number; keep: boolean; ph: number; sp: number; size: number; tri: number }

function tilesOf(src: CanvasImageSource, w: number, h: number, floor = 60) {
  const cols = Math.ceil(w / CELL)
  const rows = Math.ceil(h / CELL)
  const c = document.createElement("canvas")
  c.width = cols
  c.height = rows
  const t = c.getContext("2d", { willReadFrequently: true })
  const out: Tile[] = []
  if (!t) return out
  t.drawImage(src, 0, 0, cols, rows)
  const d = t.getImageData(0, 0, cols, rows).data
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = (j * cols + i) * 4
      if (d[k] + d[k + 1] + d[k + 2] < floor) continue
      // The tile's own color at full brightness, for the triangle it becomes.
      const top = Math.max(d[k], d[k + 1], d[k + 2]) || 1
      const color = `rgb(${Math.round((d[k] / top) * 255)},${Math.round((d[k + 1] / top) * 255)},${Math.round((d[k + 2] / top) * 255)})`
      out.push({ x: i * CELL, y: j * CELL, jx: Math.random() - 0.5, jy: Math.random() - 0.5, rot: (Math.random() - 0.5) * 0.9, s: 0, color })
    }
  }
  return out
}

/** The landing page's brain, from the design's own images. In the hero it
 *  turns toward the cursor, and its triangles stir under it. As the page
 *  scrolls it turns to face the reader, moves in, and breaks into triangles
 *  that drift behind the last section. The story is the parent element. */
export function BrainArt({ className }: { className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const dustRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const box = wrap.current
    const pic = img.current
    const dust = dustRef.current
    const story = stage?.parentElement
    if (!stage || !box || !pic || !dust || !story) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let gl: THREE.WebGLRenderer
    try {
      gl = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }
    gl.setClearColor(0x000000, 0)
    box.appendChild(gl.domElement)
    const dctx = dust.getContext("2d")

    // The side view as it should look this frame: the image plus any stirred
    // triangles. It is the texture of a plane.
    const comp = document.createElement("canvas")
    comp.width = IMG_W
    comp.height = IMG_H
    const ctx = comp.getContext("2d")
    if (!ctx || !dctx) return
    const texture = new THREE.CanvasTexture(comp)
    // Pass the pixels straight through, untouched.
    texture.colorSpace = THREE.NoColorSpace
    texture.minFilter = THREE.LinearFilter
    texture.generateMipmaps = false

    const loader = new THREE.TextureLoader()
    const sideDepth = loader.load("/hero/brain-depth.png")
    const frontMap = loader.load("/hero/front.webp")
    frontMap.colorSpace = THREE.NoColorSpace
    frontMap.minFilter = THREE.LinearFilter
    frontMap.generateMipmaps = false
    const frontDepth = loader.load("/hero/front-depth.png")

    const aspect = IMG_W / IMG_H
    const geometry = new THREE.PlaneGeometry(aspect, 1, 240, 134)
    const makePlane = (map: THREE.Texture, depth: THREE.Texture) => {
      const uniforms = {
        uMap: { value: map },
        uDepth: { value: depth },
        uTurn: { value: new THREE.Vector2(0, 0) },
        uOpacity: { value: 1 },
      }
      const mesh = new THREE.Mesh(
        geometry,
        new THREE.ShaderMaterial({
          uniforms,
          vertexShader: vertex,
          fragmentShader: fragment,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthTest: false,
        }),
      )
      return { mesh, uniforms }
    }
    const side = makePlane(texture, sideDepth)
    const front = makePlane(frontMap, frontDepth)
    front.uniforms.uOpacity.value = 0
    const scene = new THREE.Scene()
    scene.add(side.mesh, front.mesh)
    const camera = new THREE.OrthographicCamera(-aspect / 2, aspect / 2, 0.5, -0.5, -1, 1)

    const load = (src: string) => {
      const i = new Image()
      i.src = src
      return i
    }
    // Layers for stirring, loaded on the first pointer move: the image with
    // the triangles taken out (what a moved triangle leaves behind), the
    // triangles alone, and the triangles alone in pale cream.
    let layers: { plate: HTMLImageElement; fg: HTMLImageElement; pale: HTMLImageElement } | null = null
    const layersReady = () =>
      !!layers && layers.plate.complete && layers.fg.complete && layers.pale.complete && layers.fg.naturalWidth > 0
    let tiles: Tile[] = []

    // The front view's triangles alone, which break away as the page scrolls.
    const frontFg = load("/hero/front-fg.webp")
    let motes: Mote[] = []
    frontFg.addEventListener("load", () => {
      const fcx = FRONT_CX * IMG_W
      const fcy = IMG_H * 0.5
      motes = tilesOf(frontFg, IMG_W, IMG_H, 24).map((t) => {
        const dist = Math.hypot(t.x - fcx, t.y - fcy) / 460
        return {
          ...t,
          // Where it drifts to, across the whole screen (0..1).
          dx: Math.random(),
          dy: Math.random(),
          // The rim lets go first.
          delay: clamp01(1 - dist) * 0.55 + Math.random() * 0.25,
          keep: Math.random() < 0.2,
          ph: Math.random() * Math.PI * 2,
          sp: 0.4 + Math.random() * 0.8,
          size: 0.4 + Math.random() * 0.5,
          // Once loose, each becomes a small outlined triangle, a few large.
          tri: Math.random() < 0.035 ? 16 + Math.random() * 20 : 3.5 + Math.random() * 5,
        }
      })
    })

    // The turn from side view to front view, as particles: every triangle of
    // the side view travels to a triangle of the front view. They are paired
    // band by band from top to bottom and left to right inside each band, so
    // each one moves to a nearby place and the shape reads as one brain
    // turning, not a shuffle.
    const sideFg = load("/hero/brain-fg.webp")
    // The soft light under each view's triangles. It reshapes with them.
    const sideGlow = load("/hero/brain-bg.webp")
    const frontGlow = load("/hero/front-glow.webp")
    const sideDepthImg = load("/hero/brain-depth.png")
    const frontDepthImg = load("/hero/front-depth.png")
    let parts: Part[] = []
    const depthOf = (im: HTMLImageElement) => {
      const c = document.createElement("canvas")
      c.width = Math.ceil(IMG_W / CELL)
      c.height = Math.ceil(IMG_H / CELL)
      const t = c.getContext("2d", { willReadFrequently: true })
      if (!t) return (_x: number, _y: number) => 0
      t.drawImage(im, 0, 0, c.width, c.height)
      const d = t.getImageData(0, 0, c.width, c.height).data
      return (x: number, y: number) => d[(Math.floor(y / CELL) * c.width + Math.floor(x / CELL)) * 4] / 255
    }
    const buildParts = () => {
      const ready = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0
      if (parts.length || ![sideFg, frontFg, sideDepthImg, frontDepthImg].every(ready)) return
      const S = tilesOf(sideFg, IMG_W, IMG_H, 24)
      const F = tilesOf(frontFg, IMG_W, IMG_H, 24)
      if (!S.length || !F.length) return
      const sd = depthOf(sideDepthImg)
      const fd = depthOf(frontDepthImg)
      const byY = (a: Tile, b: Tile) => a.y - b.y || a.x - b.x
      S.sort(byY)
      F.sort(byY)
      const BANDS = 46
      const sx0 = Math.min(...S.map((t) => t.x))
      const sx1 = Math.max(...S.map((t) => t.x)) || 1
      const out: Part[] = []
      for (let b = 0; b < BANDS; b++) {
        const sb = S.slice(Math.floor((b * S.length) / BANDS), Math.floor(((b + 1) * S.length) / BANDS))
        const fb = F.slice(Math.floor((b * F.length) / BANDS), Math.floor(((b + 1) * F.length) / BANDS))
        if (!sb.length || !fb.length) continue
        sb.sort((p, q) => p.x - q.x)
        fb.sort((p, q) => p.x - q.x)
        const n = Math.max(sb.length, fb.length)
        for (let j = 0; j < n; j++) {
          const si = Math.floor((j * sb.length) / n)
          const fi = Math.floor((j * fb.length) / n)
          const a = sb[si]
          const f = fb[fi]
          const ax = a.x + CELL / 2
          const ay = a.y + CELL / 2
          const bx = f.x + CELL / 2
          const by = f.y + CELL / 2
          // Across the band, -1..1: the ends swing out furthest, as if round.
          const rank = n > 1 ? (j / (n - 1)) * 2 - 1 : 0
          out.push({
            sx: ax, sy: ay, sd: sd(ax, ay), fx: bx, fy: by, fd: fd(bx, by),
            stx: a.x, sty: a.y, ftx: f.x, fty: f.y,
            sGhost: j > 0 && si === Math.floor(((j - 1) * sb.length) / n),
            fGhost: j > 0 && fi === Math.floor(((j - 1) * fb.length) / n),
            // The turn sweeps across the brain, front of the side view first.
            delay: (1 - (a.x - sx0) / (sx1 - sx0)) * 0.3 + Math.random() * 0.1,
            arc: rank,
            lift: (Math.random() - 0.5) * 18,
          })
        }
      }
      parts = out
    }
    for (const i of [sideFg, frontFg, sideDepthImg, frontDepthImg]) i.addEventListener("load", buildParts)

    // Pointer, in image pixels and as -1..1 across the stage.
    const pointer = { x: 0, y: 0, nx: 0, ny: 0, inside: false }
    let stirring = false
    let dirty = true
    let stirOn = true

    const paint = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
      ctx.clearRect(0, 0, IMG_W, IMG_H)
      if (pic.complete && pic.naturalWidth) ctx.drawImage(pic, 0, 0, IMG_W, IMG_H)
      if (!layers || !layersReady()) return

      const live = pointer.inside && stirOn
      let any = false
      for (const tile of tiles) {
        let target = 0
        if (live) {
          const dist = Math.hypot(tile.x + CELL / 2 - pointer.x, tile.y + CELL / 2 - pointer.y)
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
      if (live) {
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

    // Quality steps down if frames get slow, so the motion never drops
    // below about 24 frames a second: first the pixel ratio, then the
    // number of loose triangles drawn.
    let quality = 2
    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, quality >= 2 ? 2 : 1)
      gl.setPixelRatio(dpr)
      gl.setSize(box.clientWidth, box.clientHeight, false)
      dust.width = Math.round(stage.clientWidth * dpr)
      dust.height = Math.round(stage.clientHeight * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(box)
    ro.observe(stage)

    const onMove = (e: PointerEvent) => {
      if (!layers) layers = { plate: load("/hero/brain-bg.webp"), fg: load("/hero/brain-fg.webp"), pale: load("/hero/brain-fg-pale.webp") }
      if (!tiles.length && pic.naturalWidth) tiles = tilesOf(pic, IMG_W, IMG_H)
      const r = box.getBoundingClientRect()
      pointer.x = ((e.clientX - r.left) / r.width) * IMG_W
      pointer.y = ((e.clientY - r.top) / r.height) * IMG_H
      pointer.nx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.ny = (e.clientY / window.innerHeight) * 2 - 1
      pointer.inside = true
    }
    const onLeave = () => {
      pointer.inside = false
    }
    story.addEventListener("pointermove", onMove)
    story.addEventListener("pointerdown", onMove)
    story.addEventListener("pointerleave", onLeave)

    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    io.observe(story)

    // Image pixels of the front view to stage pixels, for a plane at
    // (px, py) scaled by k, inside the box.
    const toStage = (
      ix: number, iy: number, px: number, py: number, k: number, b: DOMRect, s: DOMRect, ox = 0, oy = 0,
    ) => {
      const X = px + k * ((ix / IMG_W - 0.5) * aspect + ox)
      const Y = py + k * (0.5 - iy / IMG_H + oy)
      return [b.left - s.left + (X / aspect + 0.5) * b.width, b.top - s.top + (0.5 - Y) * b.height]
    }

    const turn = new THREE.Vector2()
    const par = { x: 0, y: 0 }
    const clock = new THREE.Clock()
    let raf = 0
    let started = false
    let dustDrawn = false
    let last = 0
    let slow = 0
    // Progress through the story, eased toward the scroll position each
    // frame, so wheel steps glide instead of jump.
    let eased = -1
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const t = clock.getElapsedTime()
      const dt = t - last
      last = t
      // Count frames slower than 1/30 s (headroom over 24 fps); a run of
      // them lowers quality one step.
      if (dt > 0 && dt < 0.5) {
        slow = dt > 1 / 30 ? slow + 1 : Math.max(0, slow - 2)
        if (slow > 45 && quality > 0) {
          quality--
          slow = 0
          resize()
        }
      }

      // How far through the story, in screen heights.
      const vh = window.innerHeight
      const raw = Math.max(0, -story.getBoundingClientRect().top / vh)
      // A big jump (a link to a section, a reload part-way) is taken at once.
      if (eased < 0 || Math.abs(raw - eased) > 1.5) eased = raw
      else eased += (raw - eased) * Math.min(1, (dt > 0 && dt < 0.5 ? dt : 1 / 60) * 9)
      const y = eased
      const narrow = window.innerWidth < 768
      const m = smooth(0.2, 0.8, y) // side view turns into the front view
      const z = smooth(1.3, 2.05, y) // front view moves in, once the text has passed
      const d = clamp01((y - 1.8) / 1.5) // and breaks apart, slowly enough to watch

      // Turn toward the cursor in the hero, otherwise a slow sway.
      const tx = pointer.inside ? -pointer.nx * 0.075 : Math.sin(t * 0.35) * 0.045
      const ty = pointer.inside ? pointer.ny * 0.045 : Math.sin(t * 0.23 + 1) * 0.02
      turn.x += (tx - turn.x) * 0.05
      turn.y += (ty - turn.y) * 0.05

      // Parallax with the cursor in the hero: the brain drifts with it, the
      // copy against it, so the two sit at different depths.
      const lean = 1 - m
      const lx = pointer.inside ? pointer.nx : 0
      const ly = pointer.inside ? pointer.ny : 0
      par.x += (lx * lean - par.x) * 0.06
      par.y += (ly * lean - par.y) * 0.06
      story.style.setProperty("--px", par.x.toFixed(4))
      story.style.setProperty("--py", par.y.toFixed(4))

      // The two views overlap and travel together, so the crossover reads as
      // one brain turning.
      const shift = narrow ? 0 : (FRONT_CX - SIDE_CX) * aspect
      side.mesh.position.set(shift * m + par.x * 0.022, -par.y * 0.016, 0)
      side.uniforms.uTurn.value.set(turn.x * (1 - m) - 0.16 * m, turn.y * (1 - m))
      // With the particles ready, the pictures only show at the two ends and
      // the particles carry the turn; otherwise the pictures cross over.
      const turning = parts.length > 0
      side.uniforms.uOpacity.value = turning ? 1 - smooth(0, 0.08, m) : 1 - smooth(0.3, 0.8, m)

      const k = 1 + z * (narrow ? 0.15 : 0.32)
      // Where the front view's brain centre should be, then the plane under it.
      const c = narrow
        ? (SIDE_CX - 0.5) * aspect
        : (SIDE_CX - 0.5 + (FRONT_CX - SIDE_CX) * m + (0.5 - FRONT_CX) * z) * aspect
      const px = c - k * (FRONT_CX - 0.5) * aspect
      const py = -z * 0.06
      front.mesh.position.set(px + par.x * 0.022, py - par.y * 0.016, 0)
      front.mesh.scale.set(k, k, 1)
      const fade = 1 - smooth(0.04, 0.7, d)
      front.uniforms.uOpacity.value = (turning ? smooth(0.92, 1, m) : smooth(0.25, 0.75, m)) * fade
      front.uniforms.uTurn.value.set(0.16 * (1 - m) + turn.x * 0.5 * m, turn.y * 0.5)

      stirOn = m < 0.01
      if (dirty || stirring || pointer.inside) {
        paint()
        texture.needsUpdate = true
        dirty = false
      }
      gl.render(scene, camera)
      if (!box.dataset.ready && sideDepth.image) box.dataset.ready = "true"

      // The turn, as particles.
      if (turning && m > 0 && m < 1) {
        const b = box.getBoundingClientRect()
        const s = stage.getBoundingClientRect()
        const unit = b.width / IMG_W
        const brainW = b.width * 0.42
        // Each end where its picture is: the side view as it sits at the
        // start, the front view as it sits at the end, sway included.
        const spx = par.x * 0.022
        const spy = -par.y * 0.016
        const fpx = narrow ? (SIDE_CX - FRONT_CX) * aspect : 0
        const layer = smooth(0, 0.08, m) * (1 - smooth(0.92, 1, m))
        dctx.setTransform(1, 0, 0, 1, 0, 0)
        dctx.clearRect(0, 0, dust.width, dust.height)
        dctx.globalCompositeOperation = "lighter"

        // The light under the brain travels with it and narrows as it turns,
        // handing over to the front view's light.
        const g = smooth(0.1, 0.9, m)
        const [scx, scy] = toStage(SIDE_CX * IMG_W, IMG_H / 2, spx, spy, 1, b, s)
        const [fcx, fcy] = toStage(FRONT_CX * IMG_W, IMG_H / 2, fpx, 0, 1, b, s)
        const gx = scx + (fcx - scx) * g
        const gy = scy + (fcy - scy) * g
        const glow = (im: HTMLImageElement, cxImg: number, a: number, sx: number) => {
          if (a < 0.01 || !im.complete || !im.naturalWidth) return
          dctx.setTransform(dpr * sx, 0, 0, dpr, dpr * gx, dpr * gy)
          dctx.globalAlpha = a * layer
          dctx.drawImage(im, -cxImg * b.width, -b.height / 2, b.width, b.height)
        }
        const turnW = 1 - 0.22 * Math.sin(Math.PI * g)
        glow(sideGlow, SIDE_CX, 1 - smooth(0.2, 0.75, m), turnW)
        glow(frontGlow, FRONT_CX, smooth(0.25, 0.8, m), turnW)

        let i = 0
        for (const p of parts) {
          i++
          if (quality === 0 && i % 2) continue
          const e0 = clamp01((m - p.delay) / 0.6)
          const e = e0 * e0 * (3 - 2 * e0)
          const [ax, ay] = toStage(p.sx, p.sy, spx, spy, 1, b, s, p.sd * turn.x, p.sd * turn.y)
          const [bx, by] = toStage(p.fx, p.fy, fpx, 0, 1, b, s, p.fd * turn.x * 0.5, p.fd * turn.y * 0.5)
          // Mid-way each triangle swings out and comes nearer, as a point on
          // a turning ball would, then settles into its new place.
          const mid = Math.sin(Math.PI * e)
          const x = ax + (bx - ax) * e + mid * p.arc * brainW * 0.22
          const y = ay + (by - ay) * e + mid * p.lift
          const sc = unit * (1 + mid * 0.2 * (1 - Math.abs(p.arc)))
          const c = smooth(0.25, 0.75, e)
          const as = (p.sGhost ? 0 : 1) * (1 - c)
          const af = (p.fGhost ? 0 : 1) * c
          // The layer hands over to the pictures at the two ends; crowded
          // mid-turn, each triangle dims a little so they don't burn white.
          const alpha = layer * (1 - mid * 0.3)
          dctx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * x, dpr * y)
          dctx.rotate(p.arc * mid * 0.6)
          if (as > 0.01) {
            dctx.globalAlpha = as * alpha
            dctx.drawImage(sideFg, p.stx, p.sty, CELL, CELL, -CELL / 2, -CELL / 2, CELL, CELL)
          }
          if (af > 0.01) {
            dctx.globalAlpha = af * alpha
            dctx.drawImage(frontFg, p.ftx, p.fty, CELL, CELL, -CELL / 2, -CELL / 2, CELL, CELL)
          }
        }
        dctx.setTransform(1, 0, 0, 1, 0, 0)
        dctx.globalCompositeOperation = "source-over"
        dctx.globalAlpha = 1
        dustDrawn = true
      } else if (d > 0 && motes.length) {
        const fg = frontFg
        const b = box.getBoundingClientRect()
        const s = stage.getBoundingClientRect()
        const W = s.width
        const H = s.height
        const unit = (b.width / IMG_W) * k
        dctx.setTransform(1, 0, 0, 1, 0, 0)
        dctx.clearRect(0, 0, dust.width, dust.height)
        dctx.globalCompositeOperation = "lighter"
        const lift = (y - 1.8) * 0.08 * H
        for (const p of motes) {
          const e0 = clamp01((d - p.delay * 0.5) / 0.5)
          if (!p.keep && e0 >= 1) continue
          if (quality === 0 && !p.keep && (p.x / CELL) % 2 < 1) continue
          const e = e0 * e0 * (3 - 2 * e0)
          const [hx, hy] = toStage(p.x + CELL / 2, p.y + CELL / 2, px, py, k, b, s)
          // Once loose, each triangle floats on its own small loop.
          const fx2 = p.dx * W + Math.sin(t * 0.21 * p.sp + p.ph) * 26
          const fy2 = ((p.dy * H - lift * p.sp + Math.cos(t * 0.17 * p.sp + p.ph) * 22) % H + H) % H
          // Burst outward on the way.
          const ox = hx - W * 0.5
          const oy = hy - H * 0.5
          const ol = Math.hypot(ox, oy) || 1
          const burst = Math.sin(Math.PI * e) * 140
          const x = hx + (fx2 - hx) * e + (ox / ol + p.jx) * burst
          const yy = hy + (fy2 - hy) * e + (oy / ol + p.jy) * burst
          const a = p.keep ? 1 - 0.3 * e : 1 - e
          if (a <= 0.01) continue
          const sc = unit * (1 + e * (p.size - 1) * (p.keep ? 1 : 2))
          const spin = p.rot * e * 3 + (p.keep ? Math.sin(t * 0.3 * p.sp + p.ph) * 0.5 * e : 0)
          // Still in place, it stands in for the fading picture; on its way
          // it shows at full strength; loose, it turns into a crisp outline.
          const w = smooth(0.3, 0.75, e)
          const sa = a * (1 - w) * (e > 0 ? Math.min(1, 1 - fade + e * 6) : 1 - fade)
          if (sa > 0.01) {
            dctx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * x, dpr * yy)
            dctx.rotate(spin)
            dctx.globalAlpha = sa
            dctx.drawImage(fg, p.x, p.y, CELL, CELL, -CELL / 2, -CELL / 2, CELL, CELL)
          }
          if (w > 0.01) {
            const r = p.tri
            dctx.setTransform(dpr, 0, 0, dpr, dpr * x, dpr * yy)
            dctx.rotate(spin)
            dctx.globalAlpha = a * w * (r > 12 ? 0.55 : 0.95)
            dctx.strokeStyle = p.color
            dctx.lineWidth = r > 12 ? 1.4 : 1
            dctx.beginPath()
            dctx.moveTo(0, -r)
            dctx.lineTo(r * 0.866, r * 0.5)
            dctx.lineTo(-r * 0.866, r * 0.5)
            dctx.closePath()
            dctx.stroke()
          }
        }
        dctx.setTransform(1, 0, 0, 1, 0, 0)
        dctx.globalCompositeOperation = "source-over"
        dctx.globalAlpha = 1
        dustDrawn = true
      } else if (dustDrawn) {
        dctx.setTransform(1, 0, 0, 1, 0, 0)
        dctx.clearRect(0, 0, dust.width, dust.height)
        dustDrawn = false
      }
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
      story.removeEventListener("pointermove", onMove)
      story.removeEventListener("pointerdown", onMove)
      story.removeEventListener("pointerleave", onLeave)
      geometry.dispose()
      ;(side.mesh.material as THREE.ShaderMaterial).dispose()
      ;(front.mesh.material as THREE.ShaderMaterial).dispose()
      texture.dispose()
      sideDepth.dispose()
      frontMap.dispose()
      frontDepth.dispose()
      gl.dispose()
      gl.domElement.remove()
      delete box.dataset.ready
      tiles = []
      motes = []
    }
  }, [])

  return (
    <div ref={stageRef} className="story-stage" aria-hidden="true">
      <div ref={wrap} className={className}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={img} src="/hero/brain.webp" alt="" width={IMG_W} height={IMG_H} decoding="async" fetchPriority="high" />
      </div>
      <canvas ref={dustRef} className="story-dust" />
    </div>
  )
}
