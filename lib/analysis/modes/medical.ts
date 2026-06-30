import type { AnalysisResult, AnalysisPayload } from "@/lib/analysis/types"

// ─── Medical mode ──────────────────────────────────────────────────────────────
// Lens: cognitive conflicts that may cause a patient or user to misunderstand
// urgency, safety, diagnosis, or required medical action. Flags wording that
// makes screening look diagnostic, weak safety warnings, unclear dosage or
// treatment language, urgency cues that are visually too subtle, or reassurance
// that appears visually stronger than caution.
// This mode formats flags as draft use-error review entries. It does not give
// medical advice, diagnose conditions, or recommend treatment.

const results: AnalysisResult[] = [
  {
    id: "1",
    label: "1",
    title: "Safety-critical action presented with a success or confirmation treatment",
    severity: "Critical",
    type: "Draft use-error flag",
    mechanism: "Color-based response priming",
    explanation:
      "A control that performs a safety-critical action — such as stopping therapy, silencing a clinical alarm, or confirming an administration — is styled with a success or confirmatory visual treatment. In a clinical context, this may cause a user to under-weight the significance of the action or execute it without intended caution.",
    recommendation:
      "Draft use-error review entry: have a human factors reviewer evaluate whether safety-critical actions require a clearly distinct visual treatment that reflects their clinical weight.",
    marker: { top: "20%", left: "26%" },
  },
  {
    id: "2",
    label: "2",
    title: "Screening or risk tool wording that may be read as diagnostic",
    severity: "Critical",
    type: "Draft use-error flag",
    mechanism: "Semantic interpretation conflict",
    explanation:
      "Copy on the screen uses language such as 'your result is', 'you have', 'detected', or 'confirmed' in a context where the output is a screening score, risk estimate, or symptom checklist — not a clinical diagnosis. Users may interpret probabilistic or screening outputs as medical conclusions.",
    recommendation:
      "Draft use-error review entry: review whether screening or risk tool outputs are clearly framed as non-diagnostic and whether the language could reasonably be interpreted as a clinical finding.",
    marker: { top: "36%", left: "54%" },
  },
  {
    id: "3",
    label: "3",
    title: "Dosage or administration instruction lacks visual distinctiveness",
    severity: "High",
    type: "Draft use-error flag",
    mechanism: "Low salience",
    explanation:
      "A dosage amount, frequency, or administration instruction is displayed with the same visual weight as surrounding supporting text. In a medical context, failure to notice or correctly parse a dosage instruction is a potential use-error pathway.",
    recommendation:
      "Draft use-error review entry: review whether dosage and administration instructions are visually distinguished from surrounding content in a way that reflects their clinical importance.",
    marker: { top: "58%", left: "38%" },
  },
  {
    id: "4",
    label: "4",
    title: "Urgency cue presented at low contrast or small size",
    severity: "High",
    type: "Draft use-error flag",
    mechanism: "Salience-urgency mismatch",
    explanation:
      "A warning, urgency indicator, or time-sensitive instruction appears in a small font size or with insufficient contrast relative to surrounding content. Users performing a task under time pressure or cognitive load may miss or de-prioritise the cue.",
    recommendation:
      "Draft use-error review entry: assess whether the visual salience of urgency indicators is proportionate to the clinical consequence of missing them.",
    marker: { top: "74%", left: "62%" },
  },
  {
    id: "5",
    label: "5",
    title: "Reassurance language visually stronger than associated caution",
    severity: "Medium",
    type: "Draft use-error flag",
    mechanism: "Asymmetric emphasis",
    explanation:
      "A reassuring statement — such as 'most people experience no side effects' or 'this is a routine procedure' — is displayed in larger, bolder, or higher-contrast text than the adjacent caution or contraindication. The visual hierarchy may cause the caution to be under-weighted.",
    recommendation:
      "Draft use-error review entry: review whether reassurance and caution statements carry visual emphasis proportionate to their relative clinical significance.",
    marker: { top: "46%", left: "18%" },
  },
]

export const medicalPayload: AnalysisPayload = {
  mode: "medical",
  disclaimer:
    "This mode formats potential conflicts as draft use-error review entries for evaluation by a qualified human factors reviewer. It is not a regulatory submission tool, does not establish FDA or IEC 62366 compliance, and does not constitute medical advice, diagnosis, or treatment recommendation. All entries require expert human review before any design decision is made.",
  results,
}
