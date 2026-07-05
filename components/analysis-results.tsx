"use client"

import { useEffect, useRef } from "react"
import { useAnalysis } from "@/components/analysis-context"
import { AnnotatedPreview } from "@/components/annotated-preview"
import { ConflictCards } from "@/components/conflict-cards"

export function AnalysisResults() {
  const { status, selectedFile, previewUrl, results } = useAnalysis()
  const sectionRef = useRef<HTMLDivElement>(null)
  const prevStatusRef = useRef(status)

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
      <AnnotatedPreview />
      {status === "done" && <ConflictCards />}
    </div>
  )
}
