// ─── Mock result dispatcher ────────────────────────────────────────────────────
// Returns a deterministic AnalysisPayload for demo/preview purposes.
// When a real backend is wired in, replace this dispatcher with an API call
// that returns the same AnalysisPayload shape — no UI changes needed.

import type { Mode, AnalysisPayload } from "@/lib/analysis/types"
import { generalPayload } from "@/lib/analysis/modes/general"
import { financePayload } from "@/lib/analysis/modes/finance"
import { medicalPayload } from "@/lib/analysis/modes/medical"

const payloads: Record<Mode, AnalysisPayload> = {
  General: generalPayload,
  Finance: financePayload,
  Medical: medicalPayload,
}

export function getMockPayload(mode: Mode): AnalysisPayload {
  return payloads[mode]
}
