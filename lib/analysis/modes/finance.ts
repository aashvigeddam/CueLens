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
    title: "Gain figure dominates the loss disclosure",
    severity: "Critical",
    type: "Risk emphasis conflict",
    mechanism: "Salience-driven selective attention",
    evidence:
      "In the top-right panel, the projected gain is large while the loss disclosure is small and faint.",
    explanation:
      "The eye takes the gain as the headline and files the risk as fine print.",
    whyItMatters:
      "Users may commit money while underweighting the downside.",
    recommendation:
      "Increase the loss disclosure to the same visual weight as the gain.",
    verify:
      "Does the risk disclosure cover the same decision as the gain figure?",
    confidence: "high",
    marker: { top: "18%", left: "58%" },
  },
  {
    id: "2",
    label: "2",
    title: "Fee disclosure appears after the commit button",
    severity: "Critical",
    type: "Cost clarity conflict",
    mechanism: "Reading order priming",
    evidence:
      "In the lower-left action area, the fee line sits below the primary commit button.",
    explanation:
      "Users can commit to a charge before the full cost enters their view.",
    whyItMatters:
      "Users can complete a paid transaction without seeing its cost.",
    recommendation:
      "Move the fee and total cost above or beside the commit button.",
    verify:
      "Is any fee information shown earlier in the flow?",
    confidence: "high",
    marker: { top: "72%", left: "32%" },
  },
  {
    id: "3",
    label: "3",
    title: "Projected figure reads as a promised outcome",
    severity: "High",
    type: "Confidence language conflict",
    mechanism: "Precision anchoring",
    evidence:
      "In the center panel, a future value appears as one precise number with no estimate label.",
    explanation:
      "A precise unlabelled number anchors as a guaranteed fact.",
    whyItMatters:
      "Users may plan around the projection as if it were certain.",
    recommendation:
      "Add an estimate label and a short assumption note beside the figure.",
    verify:
      "Is the figure a projection, and where are its assumptions shown?",
    confidence: "medium",
    marker: { top: "38%", left: "22%" },
  },
  {
    id: "4",
    label: "4",
    title: "Irreversible transfer uses a routine one-tap button",
    severity: "High",
    type: "Decision friction conflict",
    mechanism: "Commitment without confirmation",
    evidence:
      "In the right action column, an irreversible transfer is styled like routine navigation buttons.",
    explanation:
      "Nothing signals that this tap is heavier than any other.",
    whyItMatters:
      "Users can move money irreversibly with one accidental tap.",
    recommendation:
      "Add a confirmation step showing amount, destination, and irreversibility before executing.",
    verify:
      "Can this transfer be reversed or cancelled after the tap?",
    confidence: "high",
    marker: { top: "54%", left: "66%" },
  },
  {
    id: "5",
    label: "5",
    title: "Caution message dressed in success styling",
    severity: "Medium",
    type: "Semantic-visual conflict",
    mechanism: "Label-style mismatch",
    evidence:
      "In the mid-left card, risk wording sits inside a green panel with a checkmark icon.",
    explanation:
      "The success styling may make users skim past the caution.",
    whyItMatters:
      "A genuine warning is shown but functionally invisible.",
    recommendation:
      "Change the container to a warning treatment and replace the checkmark.",
    verify:
      "Is the message content cautionary despite its styling?",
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
