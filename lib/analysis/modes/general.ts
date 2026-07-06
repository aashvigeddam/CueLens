import type { AnalysisResult, AnalysisPayload } from "@/lib/analysis/types"

// ─── General mode ─────────────────────────────────────────────────────────────
// Lens: broad UI/UX cognitive conflict scan. Flags places where visual design,
// wording, hierarchy, or interaction cues may cause a user to misread the screen.
// Demo fallback payload: written to the same evidence-first standard as real
// AI output, with location phrases, harm-based severity, and direct-verb
// recommendations. Used only when no API key is set or the AI path fails.

const results: AnalysisResult[] = [
  {
    id: "1",
    label: "1",
    title: "Destructive action styled with a success color in the upper action area",
    severity: "Critical",
    type: "Semantic-visual conflict",
    mechanism: "Color-based response priming",
    evidence:
      "In the top-left action area, an action that removes or discards something is rendered as a filled green button, the same treatment used for save and confirm actions elsewhere on the screen.",
    explanation:
      "Green fill is a learned safe-to-proceed cue. When a destructive control carries the exact treatment of a constructive one, a user scanning by color rather than reading labels can trigger an irreversible removal while intending to save. The mismatch sits directly on the decision point, not in supporting content.",
    recommendation:
      "Make the destructive control visually distinct from constructive ones: use a neutral or cautionary treatment for it, and add a confirmation step before the irreversible action completes.",
    marker: { top: "22%", left: "24%" },
  },
  {
    id: "2",
    label: "2",
    title: "Promotional content outweighs the primary action in the right-side panel",
    severity: "High",
    type: "Attention hierarchy conflict",
    mechanism: "Visual weight competition",
    evidence:
      "In the right-side panel near mid-screen, a promotional banner uses larger type and stronger color than the primary action button positioned beneath it.",
    explanation:
      "The banner captures first fixation because it is bigger and brighter than the control the screen exists to serve. A user's eye lands on the promotion, and the intended next step reads as secondary content. This raises the chance of a wrong first click or of the primary path being missed entirely.",
    recommendation:
      "Make the primary action visually stronger than the promotional banner, or move the banner below the action area so it no longer competes at the decision point.",
    marker: { top: "46%", left: "62%" },
  },
  {
    id: "3",
    label: "3",
    title: "Button label in the left column names a state, not the action it triggers",
    severity: "High",
    type: "Semantic-visual conflict",
    mechanism: "Label-action mismatch",
    evidence:
      "In the left column above mid-screen, a button carries a noun-style label that describes a category or status rather than a verb describing what pressing it does.",
    explanation:
      "A noun label reads as a description, so the user must guess whether pressing it opens, applies, or toggles something. At a decision point this produces hesitation and misfires: the user either avoids the control or presses it expecting a different outcome than it delivers.",
    recommendation:
      "Rename the button to a direct action verb that states the outcome, for example change a status-style label to a form like 'Apply filter' or 'Open settings' that matches what actually happens.",
    marker: { top: "34%", left: "18%" },
  },
  {
    id: "4",
    label: "4",
    title: "Caution text sits below the action it qualifies in the lower content area",
    severity: "Medium",
    type: "Reading order conflict",
    mechanism: "Spatial sequence priming",
    evidence:
      "In the lower-center content area, a caution note about a fee or limitation is placed underneath the button it qualifies, outside the natural reading path to that button.",
    explanation:
      "Reading proceeds top to bottom, so the qualifier arrives after the commitment opportunity. A user who acts on first read completes the action without having seen the constraint, then encounters it only afterward. The cost is a surprised user rather than an immediate wrong action, which keeps the risk moderate.",
    recommendation:
      "Move the caution text above or directly beside the action it qualifies so it is read before the button can be pressed.",
    marker: { top: "70%", left: "40%" },
  },
  {
    id: "5",
    label: "5",
    title: "Confirm and cancel carry equal weight in the bottom confirmation area",
    severity: "Medium",
    type: "Spatial grouping conflict",
    mechanism: "Proximity and symmetry grouping",
    evidence:
      "In the bottom confirmation area, the confirm and cancel controls appear side by side at the same size, same shape, and near-identical fill, with no emphasis difference between them.",
    explanation:
      "Symmetric twins force the user to read both labels carefully before every choice, because nothing about the shapes says which is the expected path. Under time pressure this slows the response and occasionally produces the opposite selection, though the user can usually recover.",
    recommendation:
      "Increase the visual emphasis of the intended primary action and reduce the secondary one to a quieter style, or separate the two controls so they no longer read as an interchangeable pair.",
    marker: { top: "82%", left: "55%" },
  },
]

export const generalPayload: AnalysisPayload = {
  mode: "general",
  disclaimer: null,
  results,
}
