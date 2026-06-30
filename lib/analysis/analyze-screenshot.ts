// ─── Screenshot analysis with safe mock fallback ──────────────────────────────
// Checks for ANTHROPIC_API_KEY at runtime.
// - No key  → returns mock payload immediately (no network call).
// - Key set → calls Claude vision; on any failure returns mock payload.
// The frontend sees the same AnalysisPayload shape either way.

import Anthropic from "@anthropic-ai/sdk"
import type { Mode, AnalysisPayload, AnalysisResult, Severity } from "@/lib/analysis/types"
import { getMockPayload } from "@/lib/analysis/mock-results"
import { buildSystemPrompt, buildUserPrompt } from "@/lib/analysis/prompts"

const VALID_SEVERITIES = new Set<string>(["Critical", "High", "Medium", "Low"])
const MODEL = "claude-sonnet-4-6"
const MAX_TOKENS = 2048
const TIMEOUT_MS = 30_000 // 30 s — fall back to mock if AI hasn't responded

// ─── Structured server log (never logs API keys) ───────────────────────────────

type LogSource = "mock" | "ai"
type LogReason =
  | "no_api_key"
  | "timeout"
  | "api_error"
  | "parse_error"
  | "validation_error"
  | "success"

function log(source: LogSource, reason: LogReason, detail?: string) {
  const tag = `[analyzeScreenshot][${source}]`
  if (reason === "success") {
    console.log(`${tag} OK`)
  } else if (source === "mock") {
    console.log(`${tag} fallback_reason=${reason}${detail ? ` detail=${detail}` : ""}`)
  } else {
    console.error(`${tag} ${reason}${detail ? `: ${detail}` : ""}`)
  }
}

// ─── Schema validation ─────────────────────────────────────────────────────────

function isValidResult(r: unknown): r is AnalysisResult {
  if (!r || typeof r !== "object") return false
  const o = r as Record<string, unknown>
  return (
    typeof o.id === "string" &&
    typeof o.label === "string" &&
    typeof o.title === "string" &&
    VALID_SEVERITIES.has(o.severity as string) &&
    typeof o.type === "string" &&
    typeof o.mechanism === "string" &&
    typeof o.explanation === "string" &&
    typeof o.recommendation === "string" &&
    typeof o.marker === "object" &&
    o.marker !== null &&
    typeof (o.marker as Record<string, unknown>).top === "string" &&
    typeof (o.marker as Record<string, unknown>).left === "string"
  )
}

function isValidPayload(p: unknown): p is AnalysisPayload {
  if (!p || typeof p !== "object") return false
  const o = p as Record<string, unknown>
  return (
    typeof o.mode === "string" &&
    (o.disclaimer === null || typeof o.disclaimer === "string") &&
    Array.isArray(o.results) &&
    (o.results as unknown[]).length > 0 &&
    (o.results as unknown[]).every(isValidResult)
  )
}

// ─── JSON extraction ───────────────────────────────────────────────────────────
// Handles: bare JSON, ```json fences, JSON embedded after prose, partial wrapping.

function extractJson(text: string): unknown {
  const trimmed = text.trim()

  // 1. Strip any markdown code fences (```json ... ``` or ``` ... ```)
  const fenceStripped = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim()

  // 2. Try direct parse first (handles clean JSON responses)
  try {
    return JSON.parse(fenceStripped)
  } catch {
    // fall through
  }

  // 3. Find the first {...} block in the full text — handles prose-wrapped JSON
  const firstBrace = trimmed.indexOf("{")
  const lastBrace = trimmed.lastIndexOf("}")
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1))
    } catch {
      // fall through
    }
  }

  throw new Error("No valid JSON object found in model response.")
}

// ─── Main entry point ──────────────────────────────────────────────────────────

export async function analyzeScreenshot(
  file: Blob,
  mode: Mode,
): Promise<AnalysisPayload> {
  const apiKey = process.env.ANTHROPIC_API_KEY

  // Fast path: no key configured — return mock without any network call.
  if (!apiKey) {
    log("mock", "no_api_key")
    return getMockPayload(mode)
  }

  // Timeout controller — aborts the API call after TIMEOUT_MS.
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const imageBytes = await file.arrayBuffer()
    const base64 = Buffer.from(imageBytes).toString("base64")
    const mediaType = (file.type || "image/png") as
      | "image/png"
      | "image/jpeg"
      | "image/webp"
      | "image/gif"

    const client = new Anthropic({ apiKey })

    const message = await client.messages.create(
      {
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: buildSystemPrompt(mode),
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: { type: "base64", media_type: mediaType, data: base64 },
              },
              { type: "text", text: buildUserPrompt(mode) },
            ],
          },
        ],
      },
      { signal: controller.signal },
    )

    clearTimeout(timeoutId)

    // Extract text from the response.
    const textBlock = message.content.find((b) => b.type === "text")
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text block in Anthropic response.")
    }

    // Parse JSON — tolerates fences, prose preamble, minor wrapping.
    let parsed: unknown
    try {
      parsed = extractJson(textBlock.text)
    } catch (parseErr) {
      log("mock", "parse_error", String(parseErr))
      return getMockPayload(mode)
    }

    // Validate against AnalysisPayload schema.
    if (!isValidPayload(parsed)) {
      log("mock", "validation_error", "response did not match AnalysisPayload schema")
      return getMockPayload(mode)
    }

    // Stamp the canonical mode and cast severity literals.
    const validated: AnalysisPayload = {
      ...parsed,
      mode,
      results: parsed.results.map((r) => ({
        ...r,
        severity: r.severity as Severity,
      })),
    }

    log("ai", "success")
    return validated
  } catch (err) {
    clearTimeout(timeoutId)

    const isTimeout =
      err instanceof Error &&
      (err.name === "AbortError" || err.message.toLowerCase().includes("abort"))

    if (isTimeout) {
      log("mock", "timeout", `>${TIMEOUT_MS}ms`)
    } else {
      log("mock", "api_error", err instanceof Error ? err.message : String(err))
    }

    return getMockPayload(mode)
  }
}
