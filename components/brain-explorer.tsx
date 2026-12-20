"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { ArrowLeft, X } from "lucide-react"
import { BRAIN_REGIONS } from "@/lib/brain"

const BrainStage = dynamic(() => import("@/components/brain-stage").then((m) => m.BrainStage), {
  ssr: false,
})

function hasWebGL() {
  try {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  } catch {
    return false
  }
}

type Picked = { id: string; rect: DOMRect }

const CARD_W = 300
const GAP = 18
const EDGE = 16

/** Puts the card beside the dot, on whichever side has room; on phones it
    sits along the bottom edge so it never covers the brain's center. */
function cardStyle(rect: DOMRect): React.CSSProperties {
  const vw = window.innerWidth
  const vh = window.innerHeight
  if (vw < 640) return { left: EDGE, right: EDGE, bottom: EDGE, width: "auto" }
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const right = cx + GAP + CARD_W + EDGE <= vw
  const left = right ? cx + GAP : Math.max(EDGE, cx - GAP - CARD_W)
  const top = Math.min(Math.max(EDGE, cy - 60), vh - 300)
  return { left, top }
}

export function BrainExplorer({
  visible,
  yaw,
  onReady,
  onClose,
}: {
  visible: boolean
  yaw: number
  onReady: () => void
  onClose: () => void
}) {
  const [picked, setPicked] = useState<Picked | null>(null)
  const [webgl, setWebgl] = useState<boolean | null>(null)
  const backRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const ok = hasWebGL()
    setWebgl(ok)
    if (!ok) onReady()
  }, [onReady])

  useEffect(() => {
    if (visible) backRef.current?.focus({ preventScroll: true })
  }, [visible])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return
      if (picked) setPicked(null)
      else onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [picked, onClose])

  const onSelect = useCallback((id: string, rect: DOMRect) => {
    setPicked((p) => (p?.id === id ? null : { id, rect }))
  }, [])
  const onTurn = useCallback(() => setPicked(null), [])

  const region = picked ? BRAIN_REGIONS.find((r) => r.id === picked.id) : null
  const style = useMemo(() => (picked ? cardStyle(picked.rect) : undefined), [picked])

  return (
    <div className={`closeup ${visible ? "is-visible" : ""}`} role="dialog" aria-modal="true" aria-label="Brain map">
      {webgl && (
        <div className="absolute inset-0">
          <BrainStage
            yaw={yaw}
            selectedId={picked?.id ?? null}
            onSelect={onSelect}
            onTurn={onTurn}
            onReady={onReady}
          />
        </div>
      )}
      {webgl === false && (
        <p className="closeup-fallback">This browser can’t draw the 3D brain. Try a recent Chrome, Safari, or Firefox.</p>
      )}

      <button ref={backRef} type="button" className="pill-glass glass closeup-back" onClick={onClose}>
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back
      </button>

      {!region && <p className="closeup-hint">Drag to turn the brain. Tap a point to read about it.</p>}

      {region && (
        <div className="region-card glass" style={style} role="region" aria-live="polite" aria-label={region.name}>
          <button type="button" className="region-close" aria-label="Close" onClick={() => setPicked(null)}>
            <X className="size-4" aria-hidden="true" />
          </button>
          <p className="region-tag">{region.shortLabel}</p>
          <h2 className="region-name">{region.name}</h2>
          <p className="region-text">{region.functionText}</p>
          <p className="region-sub">In an interface</p>
          <p className="region-text">{region.productText}</p>
        </div>
      )}
    </div>
  )
}
