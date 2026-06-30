import type { AnalysisResult, AnalysisPayload } from "@/lib/analysis/types"

// ─── General mode ─────────────────────────────────────────────────────────────
// Lens: broad UI/UX cognitive conflict scan. Flags places where visual design,
// wording, hierarchy, or interaction cues may cause a user to misread the screen.
// Categories: CTA confusion, visual hierarchy mismatch, misleading labels,
// hidden warnings, semantic-visual interference, attention conflict.

const results: AnalysisResult[] = [
  {
    id: "1",
    label: "1",
    title: "Destructive action presented in a confirmatory color",
    severity: "Critical",
    type: "Semantic-visual conflict",
    mechanism: "Color-based response priming",
    explanation:
      "A delete or irreversible action uses a green or success hue that convention associates with safe, positive outcomes. The visual cue and action intent point in opposite directions, which may cause a user to proceed without recognising the consequence.",
    recommendation:
      "Have a reviewer confirm whether this destructive action should use a neutral or cautionary color treatment rather than a success hue.",
    marker: { top: "22%", left: "24%" },
  },
  {
    id: "2",
    label: "2",
    title: "Primary call to action competing with secondary element",
    severity: "High",
    type: "Attention hierarchy conflict",
    mechanism: "Visual weight competition",
    explanation:
      "A secondary element — such as a promotional banner, illustration, or supporting text — carries similar or greater visual weight than the primary call to action. This may draw attention away from the intended next step.",
    recommendation:
      "Review whether the hierarchy of visual emphasis clearly guides the user toward the intended primary action before any supporting content.",
    marker: { top: "46%", left: "62%" },
  },
  {
    id: "3",
    label: "3",
    title: "Ambiguous label does not match the action it triggers",
    severity: "High",
    type: "Semantic-visual conflict",
    mechanism: "Label-action mismatch",
    explanation:
      "A button or control label describes a state or category rather than the action it performs. Users who read the label as a description rather than an instruction may hesitate or misfire.",
    recommendation:
      "Review whether the label is written as an action verb that clearly matches the outcome the control triggers.",
    marker: { top: "34%", left: "18%" },
  },
  {
    id: "4",
    label: "4",
    title: "Warning or caution information placed below the action",
    severity: "Medium",
    type: "Reading order conflict",
    mechanism: "Spatial sequence priming",
    explanation:
      "A warning, fee, limitation, or caveat appears below the action it qualifies. Users who act before reading may not encounter the cautionary context in time to make an informed choice.",
    recommendation:
      "Consider whether cautionary information that qualifies an action should appear above or adjacent to the action, rather than after it.",
    marker: { top: "70%", left: "40%" },
  },
  {
    id: "5",
    label: "5",
    title: "Confirm and cancel controls have similar visual weight",
    severity: "Medium",
    type: "Spatial grouping conflict",
    mechanism: "Proximity and symmetry grouping",
    explanation:
      "The confirm and cancel actions appear at equal size and proximity, with no clear emphasis difference. This may slow the response or increase the chance of selecting the unintended action.",
    recommendation:
      "Review whether the primary action carries noticeably more visual emphasis, or whether spatial separation between confirm and cancel is sufficient.",
    marker: { top: "82%", left: "55%" },
  },
]

export const generalPayload: AnalysisPayload = {
  mode: "General",
  disclaimer: null,
  results,
}
