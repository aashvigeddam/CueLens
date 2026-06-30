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

// ─── Main entry point ──────────────────────────────────────────────────────────

export async function analyzeScreenshot(
  file: Blob,
  mode: Mode,
): Promise<AnalysisPayload> {
  const apiKey = process.env.ANTHROPIC_API_KEY

  // Fast path: no key configured — return mock without any network call.
  if (!apiKey) {
    console.log("[analyzeScreenshot] No ANTHROPIC_API_KEY — using mock payload.")
    return getMockPayload(mode)
  }

  try {
    const imageBytes = await file.arrayBuffer()
    const base64 = Buffer.from(imageBytes).toString("base64")
    const mediaType = (file.type || "image/png") as
      | "image/png"
      | "image/jpeg"
      | "image/webp"
      | "image/gif"

    const client = new Anthropic({ apiKey })

    const message = await client.messages.create({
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
    })

    // Extract text from the first content block.
    const textBlock = message.content.find((b) => b.type === "text")
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text block in Anthropic response.")
    }

    // Strip any accidental markdown fences before parsing.
    const raw = textBlock.text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "")
    const parsed: unknown = JSON.parse(raw)

    if (!isValidPayload(parsed)) {
      throw new Error("Anthropic response failed schema validation.")
    }

    // Cast severity strings since JSON.parse loses the literal type.
    const validated: AnalysisPayload = {
      ...parsed,
      mode,
      results: parsed.results.map((r) => ({
        ...r,
        severity: r.severity as Severity,
      })),
    }

    return validated
  } catch (err) {
    console.error("[analyzeScreenshot] AI call failed — falling back to mock:", err)
    return getMockPayload(mode)
  }
}
