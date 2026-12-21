"use client"

import { useEffect, useRef } from "react"

// The design image is 1376 × 768. It is cut into small tiles, about one
// triangle each; the cursor stirs the tiles it passes over.
const IMG_W = 1376
const IMG_H = 768
const CELL = 14

/** The hero brain: the design's own image. Where the cursor passes, the
 *  triangles grow, go pale and are pushed outward, then settle back. */
export function BrainArt({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const box = wrap.current
    const pic = img.current
    const cv = canvas.current
    const ctx = cv?.getContext("2d")
    if (!box || !pic || !cv || !ctx) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    // Layers for stirring, loaded on the first pointer move: the image with
    // the triangles taken out (what a moved triangle leaves behind), the
    // triangles alone, and the triangles alone in pale cream.
    let layers: { plate: HTMLImageElement; fg: HTMLImageElement; pale: HTMLImageElement } | null = null
    const loadLayers = () => {
      if (layers) return
      const load = (src: string) => {
        const i = new Image()
        i.src = src
        return i
      }
      layers = { plate: load("/hero/brain-bg.webp"), fg: load("/hero/brain-fg.webp"), pale: load("/hero/brain-fg-pale.webp") }
    }
    const mask = document.createElement("canvas")
    mask.width = IMG_W / 4
    mask.height = IMG_H / 4
    const mctx = mask.getContext("2d")
    if (!mctx) return
    const ready = () =>
      !!layers && layers.plate.complete && layers.fg.complete && layers.pale.complete && layers.fg.naturalWidth > 0

    // Tiles that hold something worth moving (skip the empty background).
    const cols = Math.ceil(IMG_W / CELL)
    const rows = Math.ceil(IMG_H / CELL)
    let tiles: { x: number; y: number; jx: number; jy: number; rot: number; s: number }[] = []
    const findTiles = () => {
      if (tiles.length || !pic.naturalWidth) return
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

    let w = 0
    let h = 0
    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = box.clientWidth
      h = box.clientHeight
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      kick()
    }

    // The cursor's recent path, in image pixels. Each point fades out.
    const trail: { x: number; y: number; t: number }[] = []
    const LIFE = 800
    const R = 135

    let raf = 0
    let active = false
    const draw = (now: number) => {
      raf = 0
      while (trail.length && now - trail[0].t > LIFE) trail.shift()

      const k = (w / IMG_W) * dpr
      let any = false
      for (const tile of tiles) {
        const cx = tile.x + CELL / 2
        const cy = tile.y + CELL / 2
        let target = 0
        for (const p of trail) {
          const dx = cx - p.x
          const dy = cy - p.y
          const d2 = dx * dx + dy * dy
          if (d2 > R * R) continue
          const f = (1 - Math.sqrt(d2) / R) * (1 - (now - p.t) / LIFE)
          if (f > target) target = f
        }
        // Rise fast, settle slowly.
        tile.s += (target - tile.s) * (target > tile.s ? 0.35 : 0.08)
        if (tile.s < 0.004) tile.s = 0
        if (tile.s) any = true
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, cv.width, cv.height)
      if (any && layers && ready()) {
        const { plate, fg, pale } = layers
        // Take the stirred triangles out of the picture, in soft round
        // patches along the cursor's path...
        mctx.globalCompositeOperation = "source-over"
        mctx.clearRect(0, 0, mask.width, mask.height)
        for (const p of trail) {
          const a = 1 - (now - p.t) / LIFE
          const g = mctx.createRadialGradient(p.x / 4, p.y / 4, 0, p.x / 4, p.y / 4, R / 4)
          g.addColorStop(0, `rgba(0,0,0,${0.8 * a})`)
          g.addColorStop(0.6, `rgba(0,0,0,${0.55 * a})`)
          g.addColorStop(1, "rgba(0,0,0,0)")
          mctx.fillStyle = g
          mctx.fillRect(p.x / 4 - R / 4, p.y / 4 - R / 4, R / 2, R / 2)
        }
        mctx.globalCompositeOperation = "source-in"
        mctx.drawImage(plate, 0, 0, mask.width, mask.height)
        ctx.setTransform(k, 0, 0, k, 0, 0)
        ctx.drawImage(mask, 0, 0, IMG_W, IMG_H)
        // ...and add them back, larger, paler and pushed away from the cursor.
        ctx.globalCompositeOperation = "lighter"
        const last = trail[trail.length - 1]
        for (const tile of tiles) {
          const s = Math.min(1, tile.s)
          if (!s) continue
          const cx = tile.x + CELL / 2
          const cy = tile.y + CELL / 2
          let ux = tile.jx
          let uy = tile.jy
          if (last) {
            const dx = cx - last.x
            const dy = cy - last.y
            const len = Math.hypot(dx, dy) || 1
            ux = dx / len + tile.jx * 0.7
            uy = dy / len + tile.jy * 0.7
          }
          const push = s * 20
          const scale = 1 + s * 1.25
          ctx.setTransform(k, 0, 0, k, 0, 0)
          ctx.translate(cx + ux * push, cy + uy * push)
          ctx.rotate(tile.rot * s)
          ctx.scale(scale, scale)
          ctx.globalAlpha = Math.max(0, 1 - s * 1.6) * s * 1.6
          ctx.drawImage(fg, tile.x, tile.y, CELL, CELL, -CELL / 2, -CELL / 2, CELL, CELL)
          ctx.globalAlpha = Math.min(0.72, s * 1.3) * Math.min(1, s * 1.6)
          ctx.drawImage(pale, tile.x, tile.y, CELL, CELL, -CELL / 2, -CELL / 2, CELL, CELL)
        }
        ctx.globalCompositeOperation = "source-over"
        ctx.globalAlpha = 1
      }

      if (any || trail.length || (layers && !ready())) raf = requestAnimationFrame(draw)
      else active = false
    }
    function kick() {
      if (!active) {
        active = true
        raf = requestAnimationFrame(draw)
      }
    }

    const zone = box.parentElement ?? box
    const onMove = (e: PointerEvent) => {
      loadLayers()
      findTiles()
      const r = box.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * IMG_W
      const y = ((e.clientY - r.top) / r.height) * IMG_H
      if (x < -R || y < -R || x > IMG_W + R || y > IMG_H + R) return
      trail.push({ x, y, t: performance.now() })
      if (trail.length > 40) trail.shift()
      kick()
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(box)
    zone.addEventListener("pointermove", onMove)
    zone.addEventListener("pointerdown", onMove)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      zone.removeEventListener("pointermove", onMove)
      zone.removeEventListener("pointerdown", onMove)
      tiles = []
    }
  }, [])

  return (
    <div ref={wrap} className={className} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src="/hero/brain.webp" alt="" width={IMG_W} height={IMG_H} decoding="async" fetchPriority="high" />
      <canvas ref={canvas} />
    </div>
  )
}
