"use client"

import { useAnalysis } from "@/components/analysis-context"
import { AnnotatedPreview } from "@/components/annotated-preview"
import { ConflictCards } from "@/components/conflict-cards"
import { MedicalReport } from "@/components/medical-report"
import { ExportPanel } from "@/components/export-panel"

export function AnalysisResults() {
  const { status, mode } = useAnalysis()

  if (status !== "done") return null

  return (
    <div className="cuelens-reveal">
      <AnnotatedPreview />
      <ConflictCards />
      {mode === "Medical" && <MedicalReport />}
      <ExportPanel />
    </div>
  )
}
