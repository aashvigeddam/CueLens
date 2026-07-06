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
    title: "Destructive action styled in a success color",
    severity: "Critical",
    type: "Semantic-visual conflict",
    mechanism: "Color-based response priming",
    evidence:
      "In the top-left action area, a destructive button uses the same green fill as save actions.",
    explanation:
      "Green signals a safe action, so users scanning by color can trigger an irreversible removal.",
    whyItMatters:
      "Users can destroy data while believing they are confirming something safe.",
    recommendation:
      "Use a caution color and add a confirmation step before the destructive action completes.",
    verify:
      "Does the green control perform a destructive or irreversible action?",
    confidence: "high",
    marker: { top: "22%", left: "24%" },
  },
  {
    id: "2",
    label: "2",
    title: "Promotion outweighs the primary action",
    severity: "High",
    type: "Attention hierarchy conflict",
    mechanism: "Visual weight competition",
    evidence:
      "In the right-side panel, a promotional banner is larger and brighter than the primary button below it.",
    explanation:
      "The banner takes first attention, so the intended next step reads as secondary content.",
    whyItMatters:
      "Users may click the promotion first and miss the main action.",
    recommendation:
      "Make the primary action stronger than the banner, or move the banner below it.",
    verify:
      "Which element is meant to be the primary next step here?",
    confidence: "high",
    marker: { top: "46%", left: "62%" },
  },
  {
    id: "3",
    label: "3",
    title: "Button label names a state, not an action",
    severity: "High",
    type: "Semantic-visual conflict",
    mechanism: "Label-action mismatch",
    evidence:
      "In the left column, a button uses a noun label instead of a verb.",
    explanation:
      "A noun reads as a description, so users must guess what pressing it does.",
    whyItMatters:
      "Users hesitate or trigger an outcome they did not expect.",
    recommendation:
      "Rename the button to an action verb that states the outcome.",
    verify:
      "What does pressing this control actually do?",
    confidence: "medium",
    marker: { top: "34%", left: "18%" },
  },
  {
    id: "4",
    label: "4",
    title: "Caution text sits below the action it qualifies",
    severity: "Medium",
    type: "Reading order conflict",
    mechanism: "Spatial sequence priming",
    evidence:
      "In the lower-center area, a caution note about a fee sits under the button it qualifies.",
    explanation:
      "Reading runs top to bottom, so the warning arrives after the chance to act.",
    whyItMatters:
      "Users may commit before ever seeing the constraint.",
    recommendation:
      "Move the caution text above or beside the action it qualifies.",
    verify:
      "Does the caution apply before the action is taken?",
    confidence: "medium",
    marker: { top: "70%", left: "40%" },
  },
  {
    id: "5",
    label: "5",
    title: "Confirm and cancel look interchangeable",
    severity: "Medium",
    type: "Spatial grouping conflict",
    mechanism: "Proximity and symmetry grouping",
    evidence:
      "In the bottom confirmation area, confirm and cancel share the same size, shape, and fill.",
    explanation:
      "Nothing signals the expected path, so quick choices can land on the wrong button.",
    whyItMatters:
      "Users choosing quickly may pick the opposite action.",
    recommendation:
      "Increase emphasis on the primary action and reduce the secondary one.",
    verify:
      "Which action do most users take on this screen?",
    confidence: "medium",
    marker: { top: "82%", left: "55%" },
  },
]

export const generalPayload: AnalysisPayload = {
  mode: "general",
  disclaimer: null,
  results,
}
