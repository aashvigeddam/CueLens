"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useAnalysis } from "@/components/analysis-context"
import { AnnotatedPreview } from "@/components/annotated-preview"
import { ConflictCards } from "@/components/conflict-cards"

export function AnalysisResults() {
  const { status, selectedFile, previewUrl, results } = useAnalysis()
  const sectionRef = useRef<HTMLDivElement>(null)
  const prevStatusRef = useRef(status)

  // Spotlight state: which finding (by index) is focused via a marker click
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])

  const registerCardRef = useCallback((index: number, el: HTMLDivElement | null) => {
    cardRefs.current[index] = el
  }, [])

  // New scan or new results: clear any old focus
  useEffect(() => {
    setFocusedIndex(null)
  }, [results, status])

  // Auto-scroll to the results once per completed scan: only on the
  // scanning -> done transition with real results, never on load or error.
  useEffect(() => {
    const cameFromScanning = prevStatusRef.current === "scanning"
    prevStatusRef.current = status

    if (!cameFromScanning || status !== "done" || results.length === 0) return

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    // Wait a frame so the results cards exist in the DOM before scrolling.
    const raf = requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      })
    })
    return () => cancelAnimationFrame(raf)
  }, [status, results])

  // Marker click: focus the matching card and scroll to it
  const handleMarkerClick = useCallback((index: number) => {
    const card = cardRefs.current[index]
    if (!card) return // marker without a card — do nothing

    setFocusedIndex(index)

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    requestAnimationFrame(() => {
      card.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      })
    })
  }, [])

  // ESC or click outside the focused card clears the spotlight
  useEffect(() => {
    if (focusedIndex === null) return

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setFocusedIndex(null)
    }
    function onPointerDown(e: PointerEvent) {
      const target = e.target as HTMLElement
      const card = cardRefs.current[focusedIndex as number]
      if (card?.contains(target)) return // inside the focused card
      if (target.closest("[data-issue-marker]")) return // switching markers
      setFocusedIndex(null)
    }

    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [focusedIndex])

  // Show results area only once a file has been selected
  if (!selectedFile && status === "idle") return null

  return (
    <div
      key={previewUrl ?? "empty"}
      ref={sectionRef}
      id="analysis-results"
      className="cuelens-reveal"
      style={{ scrollMarginTop: 80 }}
    >
      {/* Warm dim layer while a finding is spotlighted. pointer-events stays
          none — the document pointerdown handler clears focus, so markers
          remain clickable to switch focus directly. */}
      {focusedIndex !== null && (
        <div
          aria-hidden="true"
          className="cuelens-dim-in"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 30,
            background: "rgba(34,27,22,0.18)",
            pointerEvents: "none",
          }}
        />
      )}

      <AnnotatedPreview
        onMarkerClick={handleMarkerClick}
        focusedIndex={focusedIndex}
      />
      {status === "done" && (
        <ConflictCards
          focusedIndex={focusedIndex}
          registerCardRef={registerCardRef}
        />
      )}
    </div>
  )
}
