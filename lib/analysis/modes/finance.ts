import type { AnalysisResult, AnalysisPayload } from "@/lib/analysis/types"

// ─── Finance mode ──────────────────────────────────────────────────────────────
// Lens: cognitive conflicts that may cause a user to misunderstand financial cost,
// risk, uncertainty, or downside. Demo fallback payload written to the same
// evidence-first standard as real AI output. This mode does not give financial
// advice or evaluate products/investments.

const results: AnalysisResult[] = [
  {
    id: "1",
    label: "1",
    title: "Gain figure dominates while the loss disclosure shrinks in the top-right panel",
    severity: "Critical",
    type: "Risk emphasis conflict",
    mechanism: "Salience-driven selective attention",
    evidence:
      "In the top-right figures panel, a projected gain is set in large high-contrast type, while the adjacent loss and risk disclosure appears in visibly smaller, lower-contrast text directly beneath it.",
    explanation:
      "Both numbers describe the same decision, but only one is built to be seen. The eye takes the large gain as the headline fact and files the small print as boilerplate, so the user weighs the upside far more heavily than the downside when committing money. Because this sits on a financial commitment, the harm of the skew is direct monetary loss.",
    whyItMatters:
      "Users may commit money while weighing the upside far more heavily than the visible downside.",
    recommendation:
      "Increase the loss and risk disclosure to the same visual weight as the gain figure, and place the two side by side so neither can be read without the other.",
    verify:
      "Confirm whether the risk disclosure applies to the same decision as the highlighted gain figure.",
    confidence: "high",
    marker: { top: "18%", left: "58%" },
  },
  {
    id: "2",
    label: "2",
    title: "Fee disclosure placed below the commit button in the lower action area",
    severity: "Critical",
    type: "Cost clarity conflict",
    mechanism: "Reading order priming",
    evidence:
      "In the lower-left action area, the line stating fees and ongoing charges sits underneath the primary commit button, outside the reading path that leads to the button.",
    explanation:
      "The screen lets the user commit to a charge before the full cost has entered their view. A user who taps on first read completes a financial transaction with an incomplete picture of what it costs, and the missing information is exactly the kind that changes the decision.",
    whyItMatters:
      "Users can complete a charged transaction without ever having seen its full cost.",
    recommendation:
      "Move the full fee and total cost disclosure above or directly beside the commit button so the cost is unavoidable before the action can be taken.",
    verify:
      "Confirm whether any fee information is shown earlier in the flow before this commit point.",
    confidence: "high",
    marker: { top: "72%", left: "32%" },
  },
  {
    id: "3",
    label: "3",
    title: "Projected figure in the center panel reads as a promised outcome",
    severity: "High",
    type: "Confidence language conflict",
    mechanism: "Precision anchoring",
    evidence:
      "In the center figures panel, a future value is displayed as a single precise number with no visible label marking it as an estimate, projection, or model output.",
    explanation:
      "A precise unlabelled number anchors as a fact. The user plans around the figure as if it were guaranteed, and variability in the real outcome registers later as a broken promise. The wrong choice here is over-commitment based on perceived certainty.",
    whyItMatters:
      "Users may plan around the projected number as if it were a guaranteed outcome.",
    recommendation:
      "Add a visible 'estimate' or 'projected' label to the figure and place a short range or assumption note next to it, so the number reads as a forecast rather than a promise.",
    verify:
      "Confirm whether the figure is a projection and where its assumptions are disclosed.",
    confidence: "medium",
    marker: { top: "38%", left: "22%" },
  },
  {
    id: "4",
    label: "4",
    title: "Irreversible transfer uses a routine one-tap button in the right action column",
    severity: "High",
    type: "Decision friction conflict",
    mechanism: "Commitment without confirmation",
    evidence:
      "In the right-side action column, a transfer action that cannot be reversed is presented as a single standard button, styled identically to routine navigation actions elsewhere on the screen.",
    explanation:
      "Nothing in the control signals that this tap is heavier than any other. The user's motor habits treat it like navigation, so an accidental or premature tap moves money with no chance to reconsider. The design withholds the friction the consequence deserves.",
    whyItMatters:
      "Users can move money irreversibly with a single tap and no chance to reconsider.",
    recommendation:
      "Add a confirmation step that summarizes amount, destination, and irreversibility before executing, and make the transfer button visually distinct from routine actions.",
    verify:
      "Confirm whether this transfer can be reversed or cancelled after the tap.",
    confidence: "high",
    marker: { top: "54%", left: "66%" },
  },
  {
    id: "5",
    label: "5",
    title: "Caution message dressed in success styling in the mid-left card",
    severity: "Medium",
    type: "Semantic-visual conflict",
    mechanism: "Label-style mismatch",
    evidence:
      "In the mid-left card, a message containing limitation and risk wording is displayed inside a green panel with a checkmark icon, the same pattern used for success confirmations.",
    explanation:
      "The visual channel says all clear while the text says be careful. Most users resolve the conflict in favor of the stronger channel, the color and icon, and skim past the caution. The result is a warning that was technically shown but functionally invisible.",
    whyItMatters:
      "Users may skim past a genuine caution because the styling tells them everything is fine.",
    recommendation:
      "Change the caution message container to a neutral or warning treatment and replace the checkmark with an icon that matches cautionary content.",
    verify:
      "Confirm whether the message content is cautionary despite its success styling.",
    confidence: "medium",
    marker: { top: "28%", left: "44%" },
  },
]

export const financePayload: AnalysisPayload = {
  mode: "finance",
  disclaimer:
    "This mode identifies potential cognitive conflicts in financial interface design. It does not constitute financial advice, evaluate the suitability of any product or investment, or make recommendations about financial decisions. All flags require review by a qualified human reviewer.",
  results,
}
