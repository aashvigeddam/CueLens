// ─── Screenshot analysis with safe mock fallback ──────────────────────────────
// Checks for ANTHROPIC_API_KEY at runtime.
// - No key  → returns mock payload immediately (no network call).
// - Key set → calls Claude vision; on any failure returns mock payload.
// The frontend sees the same AnalysisPayload shape either way.

import Anthropic from "@anthropic-ai/sdk"
import type { Mode, AnalysisPayload } from "@/lib/analysis/types"
import { getMockPayload } from "@/lib/analysis/mock-results"
import { buildSystemPrompt, buildUserPrompt } from "@/lib/analysis/prompts"
import { repairAndGate } from "@/lib/analysis/quality"

const MODEL = "claude-haiku-4-5-20251001"
const MAX_TOKENS = 2048
const TIMEOUT_MS = 30_000 // 30 s — fall back to mock if AI hasn't responded

// ─── Structured server log (never logs API keys) ───────────────────────────────

type LogSource = "mock" | "ai"
type LogReason =
  | "no_api_key"
  | "timeout"
  | "api_error"
  | "parse_error"
  | "quality_gate"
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

/**
 * Reduce an error to a non-sensitive shape descriptor.
 *
 * Errors raised on an upload path can embed the request that produced them,
 * and the request here contains the user's screenshot as base64. Logging a
 * raw message or stack would copy private image data into server logs, so
 * only the class name and any HTTP status are ever recorded.
 */
function safeErrorLabel(err: unknown): string {
  if (!(err instanceof Error)) return typeof err
  const status = (err as { status?: unknown }).status
  return typeof status === "number" ? `${err.name}(status=${status})` : err.name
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
  /**
   * Media type verified from the file's magic bytes by the API route. The
   * client's declared type is never used: it is user-controlled input.
   */
  verifiedMediaType: "image/png" | "image/jpeg" | "image/webp" = "image/png",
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
    const mediaType = verifiedMediaType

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
      // The message can quote model output, which is derived from the user's
      // screenshot, so only the error's shape is recorded.
      log("mock", "parse_error", safeErrorLabel(parseErr))
      return getMockPayload(mode)
    }

    // Repair, dedupe, safety-check, and quality-gate the parsed output.
    // Weak, generic, duplicated, or unsafe findings never reach the UI.
    const gate = repairAndGate(parsed, mode)
    if (!gate.ok) {
      log("mock", "quality_gate", gate.reason)
      return getMockPayload(mode)
    }
    if (gate.dropped.length > 0) {
      console.log(
        `[analyzeScreenshot][ai] dropped_findings=[${gate.dropped.join(",")}]`,
      )
    }

    log("ai", "success")
    return gate.payload
  } catch (err) {
    clearTimeout(timeoutId)

    const isTimeout =
      err instanceof Error &&
      (err.name === "AbortError" || err.message.toLowerCase().includes("abort"))

    if (isTimeout) {
      log("mock", "timeout", `>${TIMEOUT_MS}ms`)
    } else {
      // Never log the message: an SDK error can embed the request that caused
      // it, and this request carries the screenshot as base64.
      log("mock", "api_error", safeErrorLabel(err))
    }

    return getMockPayload(mode)
  }
}
