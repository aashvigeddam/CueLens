// ─── Validation, repair, and quality gate for AI analysis output ──────────────
// Structural validity is not enough: a payload can be schema-correct and still
// be generic filler, duplicated, unsafe, or mis-annotated. Everything here runs
// server-side before a payload is allowed to reach the UI. If the gate fails,
// the caller falls back to the mock payload instead of showing weak output.

import type {
  AnalysisPayload,
  AnalysisResult,
  Confidence,
  Mode,
  Severity,
} from "./types"

// Canonical mode disclaimers — always stamped server-side; the model's own
// disclaimer text is never trusted or forwarded.
export const MODE_DISCLAIMERS: Record<Mode, string | null> = {
  general: null,
  finance:
    "This mode identifies potential cognitive conflicts in financial interface design. It does not constitute financial advice, evaluate the suitability of any product or investment, or make recommendations about financial decisions. All flags require review by a qualified human reviewer.",
  medical:
    "This mode formats potential conflicts as draft use-error review entries for evaluation by a qualified human factors reviewer. It is not a regulatory submission tool, does not establish FDA or IEC 62366 compliance, and does not constitute medical advice, diagnosis, or treatment recommendation. All entries require expert human review before any design decision is made.",
}

const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low"]
const CONFIDENCES: Confidence[] = ["low", "medium", "high"]

const MAX_FINDINGS = 6

// Generic-filler phrases that indicate a finding is not tied to visible
// evidence. A finding matching one of these AND containing no quoted UI text
// is rejected.
const GENERIC_PHRASES =
  /\b(the design|the interface could|could be clearer|improve (the )?contrast|consider adjusting|users? (may|might) be confused|visual hierarchy issue|general(ly)? confusing|overall (layout|design)|best practices?|industry standards?)\b/i

// Location vocabulary — every evidence-based finding should say WHERE on the
// screen the issue is visible ("top-right action area", "center modal footer").
const LOCATION_WORDS =
  /\b(top|bottom|left|right|center|centre|upper|lower|header|footer|modal|panel|sidebar|banner|corner|card|row|column|section|area|toolbar|nav(igation)?|above|below|beside|next to|adjacent|near the)\b/i

// A recommendation must contain at least one direct action verb to count as
// actionable; "review whether" / "consider" alone is not a recommendation.
const ACTION_VERBS =
  /\b(rename|renam\w+|move|moving|separate|separat\w+|increase|increas\w+|reduce|reduc\w+|place|plac\w+|make|mak\w+|add|add\w+|clarify|clarif\w+|split|reorder|reword|relabel|distinguish|swap|replace|remove|group|ungroup|enlarge|shrink|reposition|restyle|change|changing|use a?|display|show|label|emphasi[sz]e|de-?emphasi[sz]e)\b/i

// Harm vocabulary that justifies a Critical rating. Critical findings whose
// text shows no plausible irreversible/high-stakes harm are demoted to High.
const CRITICAL_HARM =
  /\b(delete|deleti\w+|remove[sd]? (the )?(account|data)|irreversible|irrevocabl\w+|permanent\w*|cannot be (undone|reversed)|destructive|payment|charge[sd]?|fee[s]?|transfer|invest\w*|withdraw\w*|purchase|subscri\w+|dose|dosage|medication|drug|therapy|alarm|clinical|diagnos\w+|patient|privacy|personal data|consent|legal|loss of|lose (money|funds|data)|financial (harm|loss)|overdose|safety[- ]critical)\b/i

// Unsafe phrasing per mode — checked on recommendations only, because
// explanations legitimately quote diagnosis-sounding or promise-sounding text
// that is visible in the screenshot.
const SAFETY_VIOLATIONS: Partial<Record<Mode, RegExp>> = {
  finance:
    /\b(you should (buy|sell|invest)|investment advice|guaranteed returns?|non-?compliant|violates (the )?(law|regulations?)|is illegal)\b/i,
  medical:
    /\b(you (have|likely have) [a-z]|diagnos(is|ed) (is|with)|(start|stop) taking (this|your)|take this (medication|drug)|clinically (proven|validated)|seek treatment for your)\b/i,
}

const HAS_QUOTED_TEXT = /["“”'‘’][^"“”'‘’]{2,}["“”'‘’]/

export type GateResult =
  | { ok: true; payload: AnalysisPayload; dropped: string[] }
  | { ok: false; reason: string }

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim()
}

/** Parse a CSS percentage string; returns null if unusable. */
function parsePct(v: unknown): number | null {
  if (typeof v !== "string") return null
  const n = parseFloat(v)
  return Number.isFinite(n) ? n : null
}

function clampPct(n: number): string {
  return `${Math.min(95, Math.max(5, Math.round(n)))}%`
}

function isNonEmptyString(v: unknown, min = 1): v is string {
  return typeof v === "string" && v.trim().length >= min
}

/**
 * House style: no em/en dashes in user-visible text. Numeric ranges become
 * hyphens; prose dashes become commas. Never rejects, only rewrites.
 */
export function stripDashes(text: string): string {
  return text
    .replace(/(\d)\s*[—–]\s*(\d)/g, "$1-$2")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/,\s*,/g, ",")
}

/**
 * Cap a text at N sentences. Safe trim: never cuts mid-sentence, never
 * rejects. Used to keep card copy scannable when the model over-writes.
 */
export function limitSentences(text: string, max: number): string {
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g)
  if (!sentences || sentences.length <= max) return text
  return sentences.slice(0, max).join("").trim()
}

/**
 * Validate/repair a single raw finding. Returns the repaired finding, or a
 * string describing why it was dropped.
 */
function repairFinding(raw: unknown, mode: Mode): AnalysisResult | string {
  if (!raw || typeof raw !== "object") return "not_an_object"
  const o = raw as Record<string, unknown>

  // Required text fields — repair is unsafe here, so reject when missing.
  for (const field of ["title", "type", "mechanism", "explanation", "recommendation"]) {
    if (!isNonEmptyString(o[field], 3)) return `missing_${field}`
  }
  const title = (o.title as string).trim()
  const explanation = (o.explanation as string).trim()
  const recommendation = (o.recommendation as string).trim()

  // Severity: repair capitalization; reject anything else.
  const sevRaw = typeof o.severity === "string" ? o.severity.trim() : ""
  let severity = SEVERITIES.find((s) => s.toLowerCase() === sevRaw.toLowerCase())
  if (!severity) return `invalid_severity:${sevRaw || "missing"}`

  // Confidence: optional; normalize, drop silently if invalid.
  const confRaw = typeof o.confidence === "string" ? o.confidence.trim().toLowerCase() : ""
  const confidence = CONFIDENCES.find((c) => c === confRaw)

  // Evidence: optional field, but its content requirements are enforced by the
  // generic-filler check below (evidence may also live at the start of the
  // explanation, which the prompt mandates).
  const evidence = isNonEmptyString(o.evidence, 10) ? (o.evidence as string).trim() : undefined

  // Optional one-liners: harm sentence and verification question. Sanitized
  // and passed through when present; the card hides them when absent.
  const whyItMatters = isNonEmptyString(o.whyItMatters, 10)
    ? (o.whyItMatters as string).trim()
    : undefined
  const verify = isNonEmptyString(o.verify, 10) ? (o.verify as string).trim() : undefined

  // Marker: parse and clamp into the visible 5–95% band; reject if unparsable.
  const m = o.marker as Record<string, unknown> | undefined
  const top = parsePct(m?.top)
  const left = parsePct(m?.left)
  if (top === null || left === null) return "invalid_marker"

  // Generic-filler check: a finding whose text trips the filler patterns and
  // contains no quoted visible UI text anywhere is not evidence-based.
  const allText = `${title} ${evidence ?? ""} ${explanation}`
  if (GENERIC_PHRASES.test(allText) && !HAS_QUOTED_TEXT.test(allText)) {
    return "generic_no_evidence"
  }
  if (explanation.length < 40) return "explanation_too_thin"

  // Evidence-first: a finding must carry visible evidence, either a usable
  // evidence field or quoted UI text somewhere. Generic pattern claims that
  // could apply to any UI never reach the frontend.
  if (!evidence && !HAS_QUOTED_TEXT.test(allText)) return "no_visible_evidence"

  // Screen-region specificity: evidence (or, failing that, the explanation)
  // must say WHERE the issue is visible. Findings that both lack a location
  // phrase and quote nothing are unverifiable against the screenshot.
  if (
    !LOCATION_WORDS.test(evidence ?? "") &&
    !LOCATION_WORDS.test(explanation) &&
    !HAS_QUOTED_TEXT.test(allText)
  ) {
    return "no_location"
  }

  // Actionability: recommendations need a direct verb, not just "review this".
  if (!ACTION_VERBS.test(recommendation)) return "vague_recommendation"

  // Harm-based severity: demote Critical to High when no plausible
  // destructive/financial/medical/privacy/irreversible harm appears anywhere
  // in the finding text. Repair, not reject.
  if (severity === "Critical" && !CRITICAL_HARM.test(`${allText} ${recommendation}`)) {
    severity = "High"
  }

  // Safety: recommendations must stay in interface-review territory.
  const safety = SAFETY_VIOLATIONS[mode]
  if (safety && safety.test(recommendation)) return "safety_violation"

  return {
    id: "0", // restamped after filtering
    label: "0",
    title: stripDashes(title),
    severity,
    type: stripDashes((o.type as string).trim()),
    mechanism: stripDashes((o.mechanism as string).trim()),
    // Sentence caps are safe trims, never rejections: explanation 2 sentences,
    // the one-liner fields 1 sentence each.
    explanation: limitSentences(stripDashes(explanation), 2),
    recommendation: limitSentences(stripDashes(recommendation), 1),
    marker: { top: clampPct(top), left: clampPct(left) },
    ...(evidence ? { evidence: limitSentences(stripDashes(evidence), 1) } : {}),
    ...(whyItMatters
      ? { whyItMatters: limitSentences(stripDashes(whyItMatters), 1) }
      : {}),
    ...(verify ? { verify: limitSentences(stripDashes(verify), 1) } : {}),
    ...(confidence ? { confidence } : {}),
  }
}

/**
 * Full pipeline: structural repair per finding, dedupe, safety, count gate,
 * canonical disclaimer stamping, id restamping. Never throws.
 */
export function repairAndGate(parsed: unknown, mode: Mode): GateResult {
  if (!parsed || typeof parsed !== "object") return { ok: false, reason: "not_an_object" }
  const o = parsed as Record<string, unknown>
  if (!Array.isArray(o.results)) return { ok: false, reason: "results_not_array" }

  const dropped: string[] = []
  const seenTitles = new Set<string>()
  const seenRecs = new Set<string>()
  const usable: AnalysisResult[] = []

  for (const raw of o.results as unknown[]) {
    const repaired = repairFinding(raw, mode)
    if (typeof repaired === "string") {
      dropped.push(repaired)
      continue
    }
    // Dedupe on normalized title and normalized recommendation — repeated
    // wording is a strong signal of low-effort output.
    const tKey = normalize(repaired.title)
    const rKey = normalize(repaired.recommendation)
    if (seenTitles.has(tKey)) {
      dropped.push("duplicate_title")
      continue
    }
    if (seenRecs.has(rKey)) {
      dropped.push("duplicate_recommendation")
      continue
    }
    seenTitles.add(tKey)
    seenRecs.add(rKey)
    usable.push(repaired)
  }

  // Zero usable findings is a valid outcome: either the model declared a clean
  // scan, or every returned finding was weak/generic and got dropped. Either
  // way the UI shows the clean-scan state instead of invented findings.
  if (usable.length === 0) {
    const rawSummary =
      typeof o.summary === "string" && o.summary.trim().length >= 10
        ? limitSentences(stripDashes(o.summary.trim()), 1)
        : undefined
    return {
      ok: true,
      dropped,
      payload: {
        mode,
        disclaimer: MODE_DISCLAIMERS[mode],
        results: [],
        cleanScan: true,
        ...(rawSummary ? { summary: rawSummary } : {}),
      },
    }
  }

  // Cap at MAX_FINDINGS, keeping the most severe first when trimming.
  let results = usable
  if (results.length > MAX_FINDINGS) {
    results = [...results]
      .sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity))
      .slice(0, MAX_FINDINGS)
  }

  // Restamp sequential ids/labels so markers and cards always align 1:1.
  results = results.map((r, i) => ({ ...r, id: String(i + 1), label: String(i + 1) }))

  return {
    ok: true,
    dropped,
    payload: {
      mode,
      // Server-stamped: the model's disclaimer text is never forwarded.
      disclaimer: MODE_DISCLAIMERS[mode],
      results,
    },
  }
}
