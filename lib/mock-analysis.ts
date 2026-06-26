export type Mode = "General" | "Finance" | "Medical"

export type Severity = "Critical" | "High" | "Medium" | "Low"

export type MockConflict = {
  id: string
  label: string
  title: string
  severity: Severity
  type: string
  mechanism: string
  explanation: string
  recommendation: string
  /** Marker position over the screenshot, as CSS percentages. */
  marker: { top: string; left: string }
}

const general: MockConflict[] = [
  {
    id: "F1",
    label: "F1",
    title: "Destructive action in a confirmation color",
    severity: "Critical",
    type: "Color-convention mismatch",
    mechanism: "Color-based response priming",
    explanation:
      "A delete or remove control appears in a green hue commonly read as a safe, confirmatory action. The color cue and the action intent point in different directions.",
    recommendation:
      "Have a reviewer confirm whether destructive actions should carry a neutral or cautionary color instead of a success hue.",
    marker: { top: "24%", left: "26%" },
  },
  {
    id: "F2",
    label: "F2",
    title: "Confirmatory action in a danger color",
    severity: "High",
    type: "Color-convention mismatch",
    mechanism: "Semantic-visual interference",
    explanation:
      "A primary confirm control uses a red hue often associated with errors or destructive outcomes, which may slow or mislead the response.",
    recommendation:
      "Review whether the confirm action's color matches its intended, non-destructive meaning.",
    marker: { top: "58%", left: "64%" },
  },
  {
    id: "F3",
    label: "F3",
    title: "Ambiguous adjacent actions",
    severity: "Medium",
    type: "Spatial grouping conflict",
    mechanism: "Proximity grouping",
    explanation:
      "Two competing actions sit close together with similar weight, making it unclear which is primary. This is a potential conflict worth a human look.",
    recommendation:
      "Consider whether spacing or hierarchy should more clearly separate the primary action from secondary ones.",
    marker: { top: "74%", left: "38%" },
  },
]

const finance: MockConflict[] = [
  {
    id: "F1",
    label: "F1",
    title: "Confirm payment on a danger-colored action",
    severity: "Critical",
    type: "High-friction financial cue",
    mechanism: "Color-based response priming",
    explanation:
      "A confirm-payment control uses a danger hue. For an irreversible money movement, the visual cue may conflict with the intended commit action.",
    recommendation:
      "Review whether high-impact financial confirmations use a color that matches their commit intent and friction level.",
    marker: { top: "30%", left: "62%" },
  },
  {
    id: "F2",
    label: "F2",
    title: "Cancel transfer adjacent to approve transfer",
    severity: "High",
    type: "Spatial grouping conflict",
    mechanism: "Proximity grouping",
    explanation:
      "Approve and cancel transfer controls sit immediately next to each other with comparable weight, a potential mis-selection conflict for a high-stakes action.",
    recommendation:
      "Consider added separation, confirmation, or differing emphasis between approve and cancel for transfers.",
    marker: { top: "62%", left: "30%" },
  },
  {
    id: "F3",
    label: "F3",
    title: "Warning label paired with success styling",
    severity: "Medium",
    type: "Semantic-visual interference",
    mechanism: "Label-style mismatch",
    explanation:
      "A cautionary message is presented with success styling, so the text meaning and the visual tone disagree.",
    recommendation:
      "Review whether warning content should adopt a cautionary visual treatment rather than a success one.",
    marker: { top: "20%", left: "22%" },
  },
]

const medical: MockConflict[] = [
  {
    id: "F1",
    label: "F1",
    title: "Stop infusion styled as a success action",
    severity: "Critical",
    type: "Draft use-error flag",
    mechanism: "Color-based response priming",
    explanation:
      "A stop-infusion control appears with success styling. In a clinical context, the visual cue may not communicate the safety-critical nature of stopping therapy.",
    recommendation:
      "Draft use-error review entry: have a human factors reviewer evaluate whether stop controls should use a clearly distinct, safety-oriented treatment.",
    marker: { top: "22%", left: "28%" },
  },
  {
    id: "F2",
    label: "F2",
    title: "Confirm dose styled as a danger action",
    severity: "High",
    type: "Draft use-error flag",
    mechanism: "Semantic-visual interference",
    explanation:
      "A confirm-dose control uses a danger hue, which may conflict with the intended, expected confirmation step and slow the response.",
    recommendation:
      "Draft use-error review entry: review whether dose confirmation styling matches the intended action and reduces hesitation.",
    marker: { top: "50%", left: "66%" },
  },
  {
    id: "F3",
    label: "F3",
    title: "Silence alarm as a low-contrast action",
    severity: "Medium",
    type: "Draft use-error flag",
    mechanism: "Low salience",
    explanation:
      "A silence-alarm control has low contrast relative to its surroundings, a potential perception conflict for a time-sensitive action.",
    recommendation:
      "Draft use-error review entry: review whether alarm-related controls have sufficient contrast and salience.",
    marker: { top: "70%", left: "40%" },
  },
  {
    id: "F4",
    label: "F4",
    title: "System-normal indicator near a warning-style state",
    severity: "Low",
    type: "Draft use-error flag",
    mechanism: "State adjacency",
    explanation:
      "A system-normal indicator sits beside a warning-styled element, which may create ambiguity about the current system state.",
    recommendation:
      "Draft use-error review entry: review whether state indicators are visually separated from warning treatments.",
    marker: { top: "40%", left: "20%" },
  },
]

const byMode: Record<Mode, MockConflict[]> = { General: general, Finance: finance, Medical: medical }

export function getMockResults(mode: Mode): MockConflict[] {
  return byMode[mode]
}

export const severityOrder: Severity[] = ["Critical", "High", "Medium", "Low"]

export const severityStyles: Record<
  Severity,
  { dot: string; badge: string }
> = {
  Critical: {
    dot: "bg-destructive",
    badge: "border-destructive/40 bg-destructive/15 text-destructive",
  },
  High: {
    dot: "bg-accent",
    badge: "border-accent/40 bg-accent/15 text-accent",
  },
  Medium: {
    dot: "bg-primary",
    badge: "border-primary/40 bg-primary/15 text-primary",
  },
  Low: {
    dot: "bg-muted-foreground",
    badge: "border-border bg-secondary/60 text-muted-foreground",
  },
}
