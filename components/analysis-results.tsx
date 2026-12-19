"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useAnalysis } from "@/components/analysis-context"
import { CheckCircle2 } from "lucide-react"
import { AnnotatedPreview } from "@/components/annotated-preview"
import { ConflictCards } from "@/components/conflict-cards"

// Calm, glass-styled panel shown when a completed scan returns zero findings.
// Reads as a successful scan, not an error.
function CleanScanPanel() {
  return (
    <section className="px-4 pb-16 pt-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="glass-surface-strong flex flex-col items-center gap-3 rounded-2xl px-6 py-10 text-center">
          <CheckCircle2
            className="size-8"
            style={{ color: "#667BE3" }}
            aria-hidden="true"
          />
          <h2
            className="text-xl tracking-tight sm:text-2xl"
            style={{
              fontFamily: "var(--font-spartan), system-ui, sans-serif",
              color: "#0F248C",
            }}
          >
            No strong cognitive conflicts found
          </h2>
          <p
            className="max-w-xl text-sm leading-relaxed"
            style={{
              fontFamily: "var(--font-elms), system-ui, sans-serif",
              color: "rgba(15,36,140,0.56)",
            }}
          >
            CueLens did not find clear evidence of semantic, hierarchy, warning
            placement, or action conflict issues in this screenshot. A human
            reviewer should still confirm before relying on it.
          </p>
          <p
            className="text-xs"
            style={{
              fontFamily: "var(--font-elms), system-ui, sans-serif",
              color: "rgba(15,36,140,0.38)",
            }}
          >
            Try another mode if this screen involves finance or medical decisions.
          </p>
        </div>
      </div>
    </section>
  )
}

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

    // Scroll on every completed scan, including a clean scan (zero results),
    // so the clean-state panel is seen.
    if (!cameFromScanning || status !== "done") return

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
            background: "rgba(15,36,140,0.18)",
            pointerEvents: "none",
          }}
        />
      )}

      <AnnotatedPreview
        onMarkerClick={handleMarkerClick}
        focusedIndex={focusedIndex}
      />
      {status === "done" && results.length === 0 && <CleanScanPanel />}
      {status === "done" && results.length > 0 && (
        <ConflictCards
          focusedIndex={focusedIndex}
          registerCardRef={registerCardRef}
        />
      )}
    </div>
  )
}
