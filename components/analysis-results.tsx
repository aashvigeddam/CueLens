"use client"

import { useAnalysis } from "@/components/analysis-context"
import { AnnotatedPreview } from "@/components/annotated-preview"
import { ConflictCards } from "@/components/conflict-cards"

export function AnalysisResults() {
  const { status, selectedFile, previewUrl } = useAnalysis()

  // Show results area only once a file has been selected
  if (!selectedFile && status === "idle") return null

  return (
    <div key={previewUrl ?? "empty"} className="cuelens-reveal">
      <AnnotatedPreview />
      {status === "done" && <ConflictCards />}
    </div>
  )
}
