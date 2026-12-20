"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { ArrowLeft, ChevronLeft } from "lucide-react"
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

export function BrainExplorer({
  visible,
  onReady,
  onClose,
}: {
  /** Fully faded in and interactive. */
  visible: boolean
  onReady: () => void
  onClose: () => void
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [webgl, setWebgl] = useState<boolean | null>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const selected = BRAIN_REGIONS.find((r) => r.id === selectedId) ?? null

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
      if (selectedId) setSelectedId(null)
      else onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [selectedId, onClose])

  const select = useCallback((id: string) => setSelectedId((cur) => (cur === id ? null : id)), [])

  return (
    <div
      className={`explorer ${visible ? "is-visible" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Brain map"
      aria-hidden={!visible}
    >
      <div className="explorer-stage">
        {webgl === false ? (
          <p className="explorer-fallback">This browser can’t show the 3D brain. The regions are listed alongside.</p>
        ) : webgl ? (
          <div className="explorer-canvas">
            <BrainStage selectedId={selectedId} onSelect={select} onReady={onReady} />
          </div>
        ) : null}

        <button ref={backRef} type="button" className="explorer-back" onClick={onClose}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </button>
        <p className="explorer-hint" aria-hidden="true">
          Drag to turn · Scroll to zoom · Tap a point
        </p>
      </div>

      <aside className="explorer-panel" aria-live="polite">
        {selected ? (
          <div key={selected.id} className="explorer-detail">
            <button type="button" className="explorer-all" onClick={() => setSelectedId(null)}>
              <ChevronLeft className="size-4" aria-hidden="true" />
              All regions
            </button>
            <p className="explorer-tag">{selected.shortLabel}</p>
            <h2 className="explorer-title">{selected.name}</h2>
            <p className="explorer-text">{selected.functionText}</p>
            <h3 className="explorer-sub">What CueLens looks for</h3>
            <p className="explorer-text">{selected.productText}</p>
          </div>
        ) : (
          <div className="explorer-detail">
            <h2 className="explorer-title">Why a mixed signal costs a beat</h2>
            <p className="explorer-text">
              When a word and its color disagree, the brain has to stop one reading to act on the
              other. Psychologists call it the Stroop effect. Interfaces trigger it too: a
              destructive button in a safe color, a warning placed after the action it warns about.
            </p>
            <p className="explorer-text explorer-muted">
              The points map each kind of conflict CueLens flags to the region it leans on. It is a
              teaching metaphor, not anatomy.
            </p>
            <ul className="explorer-list">
              {BRAIN_REGIONS.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => setSelectedId(r.id)}>
                    <span className="explorer-list-name">{r.name}</span>
                    <span className="explorer-list-tag">{r.shortLabel}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* The light the hero video dissolved into. It clears to reveal the 3D
          brain, and returns on the way out, so the two brains never cross. */}
      <div className="explorer-veil" aria-hidden="true" />
    </div>
  )
}
