"use client"

import { useEffect, useRef } from "react"

/** The hero brain: the design's own image, with a lens that follows the
 *  cursor. Under the lens the triangles are drawn larger and nearly white. */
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

    const lens = document.createElement("canvas")
    const lctx = lens.getContext("2d")
    if (!lctx) return

    let w = 0
    let h = 0
    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = box.clientWidth
      h = box.clientHeight
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(box)

    // Lens state, eased toward the pointer.
    const pos = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }
    let open = 0
    let openTarget = 0
    let raf = 0

    const draw = () => {
      raf = 0
      pos.x += (target.x - pos.x) * 0.2
      pos.y += (target.y - pos.y) * 0.2
      open += (openTarget - open) * 0.15
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, cv.width, cv.height)

      if (open > 0.01 && pic.complete && pic.naturalWidth) {
        const r = w * 0.085 * open
        const zoom = 1.45
        const size = Math.ceil(r * 2 * dpr)
        if (lens.width !== size) {
          lens.width = size
          lens.height = size
        }
        // Magnified, desaturated, brightened crop of the image under the cursor.
        const sx = pic.naturalWidth / w
        const sy = pic.naturalHeight / h
        const srcR = r / zoom
        lctx.globalCompositeOperation = "source-over"
        lctx.clearRect(0, 0, size, size)
        lctx.filter = "saturate(0.25) brightness(1.9) contrast(1.15)"
        lctx.drawImage(pic, (pos.x - srcR) * sx, (pos.y - srcR) * sy, srcR * 2 * sx, srcR * 2 * sy, 0, 0, size, size)
        lctx.filter = "none"
        // Soft round edge.
        const g = lctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
        g.addColorStop(0, "rgba(0,0,0,1)")
        g.addColorStop(0.6, "rgba(0,0,0,0.9)")
        g.addColorStop(1, "rgba(0,0,0,0)")
        lctx.globalCompositeOperation = "destination-in"
        lctx.fillStyle = g
        lctx.fillRect(0, 0, size, size)
        ctx.globalAlpha = Math.min(1, open)
        ctx.drawImage(lens, (pos.x - r) * dpr, (pos.y - r) * dpr)
        ctx.globalAlpha = 1
      }

      const moving = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3
      if (moving || Math.abs(openTarget - open) > 0.005) raf = requestAnimationFrame(draw)
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }

    const zone = box.parentElement ?? box
    const onMove = (e: PointerEvent) => {
      const rect = box.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      if (openTarget === 0 && open < 0.05) {
        pos.x = x
        pos.y = y
      }
      target.x = x
      target.y = y
      openTarget = x >= 0 && y >= 0 && x <= w && y <= h ? 1 : 0
      kick()
    }
    const onLeave = () => {
      openTarget = 0
      kick()
    }
    zone.addEventListener("pointermove", onMove)
    zone.addEventListener("pointerdown", onMove)
    zone.addEventListener("pointerleave", onLeave)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      zone.removeEventListener("pointermove", onMove)
      zone.removeEventListener("pointerdown", onMove)
      zone.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <div ref={wrap} className={className} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src="/hero/brain.webp" alt="" width={1376} height={768} decoding="async" fetchPriority="high" />
      <canvas ref={canvas} />
    </div>
  )
}
