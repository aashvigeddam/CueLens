import type { AnalysisResult, AnalysisPayload } from "@/lib/analysis/types"

// ─── Finance mode ──────────────────────────────────────────────────────────────
// Lens: cognitive conflicts that may cause a user to misunderstand financial cost,
// risk, uncertainty, or downside. Flags overemphasised upside, underemphasised
// risk, hidden fees, unclear total cost, misleading confidence language, and
// CTAs that appear before key financial context.
// This mode does not give financial advice or evaluate products/investments.

const results: AnalysisResult[] = [
  {
    id: "1",
    label: "1",
    title: "Upside figure more visually prominent than risk or loss disclosure",
    severity: "Critical",
    type: "Risk emphasis conflict",
    mechanism: "Salience-driven selective attention",
    explanation:
      "A return, gain, or positive outcome figure is displayed in large, high-contrast typography, while the associated risk, loss potential, or uncertainty disclosure is presented in smaller or lower-contrast text. This asymmetry may cause a user to weight the upside more heavily than they would if both were presented equally.",
    recommendation:
      "Have a reviewer assess whether the relative visual weight of upside and risk figures accurately represents the user's potential range of outcomes.",
    marker: { top: "18%", left: "58%" },
  },
  {
    id: "2",
    label: "2",
    title: "Fee or total cost information appears after the commitment action",
    severity: "Critical",
    type: "Cost clarity conflict",
    mechanism: "Reading order priming",
    explanation:
      "Information about fees, ongoing charges, or total cost of the transaction is positioned below or after the primary action control. A user who commits before reading the full screen may not have encountered the cost context.",
    recommendation:
      "Review whether full cost disclosure — including fees and charges — is positioned before or alongside the primary action, not after it.",
    marker: { top: "72%", left: "32%" },
  },
  {
    id: "3",
    label: "3",
    title: "Projected or estimated figure presented without uncertainty framing",
    severity: "High",
    type: "Confidence language conflict",
    mechanism: "Precision anchoring",
    explanation:
      "A future value, return, or outcome figure is displayed as a specific number without clear indication that it is a projection, estimate, or model output. Precise figures without uncertainty framing may be interpreted as guaranteed outcomes.",
    recommendation:
      "Review whether forecast or projected figures are clearly labelled as estimates and whether the basis and assumptions are accessible to the user before they act.",
    marker: { top: "38%", left: "22%" },
  },
  {
    id: "4",
    label: "4",
    title: "Irreversible or high-consequence action without friction signal",
    severity: "High",
    type: "Decision friction conflict",
    mechanism: "Commitment without confirmation",
    explanation:
      "A payment, transfer, or investment action that is difficult or impossible to reverse uses a single-tap or minimal-friction pattern. The visual design does not signal the weight or finality of the commitment.",
    recommendation:
      "Have a reviewer consider whether high-consequence financial actions warrant a confirmation step, summary of consequences, or additional friction before execution.",
    marker: { top: "54%", left: "66%" },
  },
  {
    id: "5",
    label: "5",
    title: "Risk or caution label styled with a success or confidence treatment",
    severity: "Medium",
    type: "Semantic-visual conflict",
    mechanism: "Label-style mismatch",
    explanation:
      "A message containing risk, caution, or limitation language is displayed using a visual treatment — such as green, a checkmark, or a success card — commonly associated with positive confirmation. The label meaning and the visual tone point in different directions.",
    recommendation:
      "Review whether cautionary financial disclosures use a visual treatment that is consistent with their cautionary content.",
    marker: { top: "28%", left: "44%" },
  },
]

export const financePayload: AnalysisPayload = {
  mode: "Finance",
  disclaimer:
    "This mode identifies potential cognitive conflicts in financial interface design. It does not constitute financial advice, evaluate the suitability of any product or investment, or make recommendations about financial decisions. All flags require review by a qualified human reviewer.",
  results,
}
