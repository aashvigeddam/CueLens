// Re-export shim — keeps existing imports working while the real logic
// has moved to lib/analysis/. Remove this file once all imports are updated.
export type { Mode, Severity, AnalysisResult as MockConflict } from "@/lib/analysis/types"

import type { Mode } from "@/lib/analysis/types"
import { getMockPayload } from "@/lib/analysis/mock-results"

/** @deprecated Use getMockPayload() from lib/analysis/mock-results instead. */
export function getMockResults(mode: Mode) {
  return getMockPayload(mode).results
}
