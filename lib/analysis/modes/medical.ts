import type { AnalysisResult, AnalysisPayload } from "@/lib/analysis/types"

// ─── Medical mode ──────────────────────────────────────────────────────────────
// Lens: cognitive conflicts that may cause a patient or user to misunderstand
// urgency, safety, diagnosis, or required medical action. Demo fallback payload
// written to the same evidence-first standard as real AI output. Flags are
// draft use-error review entries only; this mode does not give medical advice,
// diagnose conditions, or recommend treatment.

const results: AnalysisResult[] = [
  {
    id: "1",
    label: "1",
    title: "Therapy-stop control styled as a routine confirm",
    severity: "Critical",
    type: "Draft use-error flag",
    mechanism: "Color-based response priming",
    evidence:
      "In the upper-left control area, a therapy-stop control matches the calm styling of routine acknowledge buttons.",
    explanation:
      "Users moving quickly read the styling, not the label, and can interrupt therapy by mistake.",
    whyItMatters:
      "Accidental activation here has direct clinical consequence.",
    recommendation:
      "Make the control visually distinct and add a confirmation stating the clinical consequence.",
    verify:
      "What happens clinically if this control is activated accidentally?",
    confidence: "high",
    marker: { top: "20%", left: "26%" },
  },
  {
    id: "2",
    label: "2",
    title: "Screening result phrased as a diagnosis",
    severity: "Critical",
    type: "Draft use-error flag",
    mechanism: "Semantic interpretation conflict",
    evidence:
      "In the center result card, the screening output opens with definitive phrasing such as 'your result is'.",
    explanation:
      "Definitive phrasing turns a statistical screen into a verdict in the reader's mind.",
    whyItMatters:
      "A patient may act on a screening estimate as if it were a diagnosis.",
    recommendation:
      "Reword the heading to screening language and add a line stating it is not a diagnosis.",
    verify:
      "Is the output a screening estimate rather than a diagnostic result?",
    confidence: "high",
    marker: { top: "36%", left: "54%" },
  },
  {
    id: "3",
    label: "3",
    title: "Dosage line blends into surrounding text",
    severity: "High",
    type: "Draft use-error flag",
    mechanism: "Low salience",
    evidence:
      "In the mid-left instruction block, the dosage matches the size and weight of the text around it.",
    explanation:
      "The one line a reader must not miss looks identical to lines they may skim.",
    whyItMatters:
      "A missed or misread dosage is a direct use-error pathway.",
    recommendation:
      "Place the dosage, frequency, and route in a distinct labelled block above the prose.",
    verify:
      "Can the dosage line be missed at a glance?",
    confidence: "high",
    marker: { top: "58%", left: "38%" },
  },
  {
    id: "4",
    label: "4",
    title: "Urgency instruction understated in the notice area",
    severity: "High",
    type: "Draft use-error flag",
    mechanism: "Salience-urgency mismatch",
    evidence:
      "In the lower-right notice area, a time-sensitive instruction is small and low contrast under stronger content.",
    explanation:
      "Attention follows the layout, so the urgent line is read last or not at all.",
    whyItMatters:
      "A user under load may miss the instruction whose timing matters.",
    recommendation:
      "Move the time-sensitive instruction above the routine content and increase its contrast.",
    verify:
      "How time-critical is the understated instruction?",
    confidence: "medium",
    marker: { top: "74%", left: "62%" },
  },
  {
    id: "5",
    label: "5",
    title: "Reassurance outweighs the adjacent caution",
    severity: "Medium",
    type: "Draft use-error flag",
    mechanism: "Asymmetric emphasis",
    evidence:
      "In the mid-screen info card, a reassuring statement is larger and bolder than the caution beside it.",
    explanation:
      "Readers take away the comfort and discount the caveat.",
    whyItMatters:
      "Readers end up less alert than the content intends.",
    recommendation:
      "Make the caution at least equal in weight to the reassurance beside it.",
    verify:
      "How clinically significant is the caution next to the reassurance?",
    confidence: "medium",
    marker: { top: "46%", left: "18%" },
  },
]

export const medicalPayload: AnalysisPayload = {
  mode: "medical",
  disclaimer:
    "This mode formats potential conflicts as draft use-error review entries for evaluation by a qualified human factors reviewer. It is not a regulatory submission tool, does not establish FDA or IEC 62366 compliance, and does not constitute medical advice, diagnosis, or treatment recommendation. All entries require expert human review before any design decision is made.",
  results,
}
