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
    title: "Therapy-stop control styled as a routine confirm in the upper-left control area",
    severity: "Critical",
    type: "Draft use-error flag",
    mechanism: "Color-based response priming",
    evidence:
      "In the upper-left control area, a control that stops or interrupts therapy is rendered with the same calm confirmatory styling as routine acknowledge buttons elsewhere on the screen.",
    explanation:
      "The clinical weight of the action and its visual weight point in opposite directions. A clinician or patient moving quickly reads the styling, not the label, and can interrupt therapy while intending a routine acknowledgement. Accidental activation here has direct clinical consequence, which is what makes the mismatch critical rather than cosmetic.",
    whyItMatters:
      "A user can interrupt therapy accidentally while intending a routine acknowledgement.",
    recommendation:
      "Make the therapy-stop control visually distinct from routine actions and add a confirmation step that states the clinical consequence before it executes.",
    verify:
      "Confirm the clinical consequence of activating this control accidentally.",
    confidence: "high",
    marker: { top: "20%", left: "26%" },
  },
  {
    id: "2",
    label: "2",
    title: "Screening result phrased as a diagnosis in the center result card",
    severity: "Critical",
    type: "Draft use-error flag",
    mechanism: "Semantic interpretation conflict",
    evidence:
      "In the center result card, the output of a screening or risk tool is introduced with definitive phrasing such as 'your result is' rather than language marking it as a probability or screening estimate.",
    explanation:
      "Definitive phrasing converts a statistical screen into a verdict in the reader's mind. A patient may treat the number as a confirmed clinical finding and act on it, either with unwarranted alarm or unwarranted reassurance, without the follow-up a screening result actually calls for.",
    whyItMatters:
      "A patient may treat a screening estimate as a confirmed diagnosis and act on it.",
    recommendation:
      "Reword the result heading to screening language, for example 'screening estimate' or 'risk indicator', and add a line stating that the output is not a diagnosis and what the appropriate next step is.",
    verify:
      "Confirm whether the output is a screening estimate rather than a diagnostic result.",
    confidence: "high",
    marker: { top: "36%", left: "54%" },
  },
  {
    id: "3",
    label: "3",
    title: "Dosage line blends into surrounding text in the mid-left instruction block",
    severity: "High",
    type: "Draft use-error flag",
    mechanism: "Low salience",
    evidence:
      "In the mid-left instruction block, the dosage amount and frequency are set in the same size, weight, and color as the descriptive sentences around them.",
    explanation:
      "The one line the reader must not miss is typographically indistinguishable from the lines they may safely skim. Under real conditions, tiredness, worry, small screens, the dosage value is exactly the detail most likely to be skipped or misread, and a missed dosage detail is a direct use-error pathway.",
    whyItMatters:
      "A reader can miss or misread the dosage, which is a direct use-error pathway.",
    recommendation:
      "Increase the visual weight of the dosage amount, frequency, and route, and separate them from surrounding prose, for example place them in a distinct labelled block above the descriptive text.",
    verify:
      "Confirm which line on this screen carries the dosage and whether it can be missed at a glance.",
    confidence: "high",
    marker: { top: "58%", left: "38%" },
  },
  {
    id: "4",
    label: "4",
    title: "Urgency instruction understated in the lower-right notice area",
    severity: "High",
    type: "Draft use-error flag",
    mechanism: "Salience-urgency mismatch",
    evidence:
      "In the lower-right notice area, a time-sensitive instruction is set in small, low-contrast text beneath visually stronger routine content.",
    explanation:
      "The layout ranks the urgent line below the routine ones, so attention follows the same order. A user acting under load processes the prominent content and never reaches the instruction whose timing actually matters. The missed warning changes what the user does next, which is the harm.",
    whyItMatters:
      "A user under load may never reach the instruction whose timing actually matters.",
    recommendation:
      "Move the time-sensitive instruction above the routine content and increase its contrast and size so its prominence matches its urgency.",
    verify:
      "Confirm how time-critical the understated instruction actually is.",
    confidence: "medium",
    marker: { top: "74%", left: "62%" },
  },
  {
    id: "5",
    label: "5",
    title: "Reassurance outweighs the adjacent caution in the mid-screen info card",
    severity: "Medium",
    type: "Draft use-error flag",
    mechanism: "Asymmetric emphasis",
    evidence:
      "In the mid-screen information card, a reassuring statement is set larger and bolder than the caution note placed directly beside it.",
    explanation:
      "Two statements share one card but not one voice: the comfort is loud and the caveat is quiet. Readers take away the reassurance and discount the caution, which skews their sense of when attention is actually needed. The reader is left less alert than the content intends, though no immediate action is misdirected.",
    whyItMatters:
      "Readers come away less alert than the content intends because the caution is under-weighted.",
    recommendation:
      "Make the caution note at least equal in visual weight to the reassurance beside it, or separate the two statements so the caution is read on its own.",
    verify:
      "Confirm the clinical significance of the caution relative to the reassurance beside it.",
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
