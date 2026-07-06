// ─── Shared analysis result schema ────────────────────────────────────────────
// This is the contract between backend (future) and UI. The UI renders any
// AnalysisResult[] regardless of which mode produced it.

export type Mode = "general" | "finance" | "medical"

/** Human-readable label for display only — do not use as a key. */
export const MODE_LABELS: Record<Mode, string> = {
  general: "General",
  finance: "Finance",
  medical: "Medical",
}

export type Severity = "Critical" | "High" | "Medium" | "Low"

/** Model self-reported confidence for a finding (validated server-side). */
export type Confidence = "low" | "medium" | "high"

/** One flagged conflict item — same shape across all modes. */
export type AnalysisResult = {
  /** Short numeric identifier shown on the marker, e.g. "1" */
  id: string
  /** Display label on the screenshot marker bubble */
  label: string
  /** One-line title of the potential conflict */
  title: string
  severity: Severity
  /**
   * Mode-scoped conflict category, e.g.:
   * General  → "Semantic-visual conflict" | "Attention hierarchy" | …
   * Finance  → "Risk emphasis conflict" | "Cost clarity issue" | …
   * Medical  → "Urgency signal conflict" | "Draft use-error flag" | …
   */
  type: string
  /** The cognitive mechanism being triggered, e.g. "Color-based response priming" */
  mechanism: string
  /** Plain-language explanation of the potential conflict */
  explanation: string
  /** What a human reviewer should check or consider */
  recommendation: string
  /** Where to place the marker on the uploaded screenshot (CSS %) */
  marker: { top: string; left: string }
  /** Literal visible screenshot evidence supporting the flag (optional; AI path). */
  evidence?: string
  /** One concise sentence of concrete user harm (optional; hidden when absent). */
  whyItMatters?: string
  /** Short question a human should answer before acting (optional; hidden when absent). */
  verify?: string
  /** Model confidence in the finding, based on evidence strength (optional; AI path). */
  confidence?: Confidence
}

/** Top-level result payload — what a future backend would return. */
export type AnalysisPayload = {
  mode: Mode
  disclaimer: string | null  // null for General; non-null for Finance & Medical
  results: AnalysisResult[]
  /** True when the scan found no strong cognitive conflicts (results is empty). */
  cleanScan?: boolean
  /** One-sentence model summary for a clean scan (optional; sanitized server-side). */
  summary?: string
}

export const SEVERITY_ORDER: Severity[] = ["Critical", "High", "Medium", "Low"]
