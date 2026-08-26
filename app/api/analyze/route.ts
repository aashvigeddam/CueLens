import { NextRequest, NextResponse } from "next/server"
import type { Mode } from "@/lib/analysis/types"
import { analyzeScreenshot } from "@/lib/analysis/analyze-screenshot"
import { checkRateLimit, clientKey } from "@/lib/security/rate-limit"
import { detectImageType, SNIFF_BYTES } from "@/lib/security/image-validation"

// Node runtime: the Anthropic SDK and Buffer are used downstream.
export const runtime = "nodejs"
// Uploads are never persisted, so nothing about this response is cacheable.
export const dynamic = "force-dynamic"
export const maxDuration = 45

const VALID_MODES = new Set<string>(["general", "finance", "medical"])

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB
// Multipart framing adds overhead on top of the file itself.
const MAX_REQUEST_BYTES = MAX_FILE_BYTES + 512 * 1024

/**
 * Responses carry no-store because a scan result describes a user's private
 * screenshot. No proxy, CDN, or browser should retain it.
 */
function json(body: unknown, status: number, extraHeaders?: Record<string, string>) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  })
}

/**
 * Client-facing errors are fixed strings. User input is never reflected back
 * in a response, and server internals are never described to the caller.
 */
export async function POST(req: NextRequest) {
  // ── Throttle before doing any work ───────────────────────────────────────────
  const limit = checkRateLimit(clientKey(req.headers))
  if (!limit.allowed) {
    return json(
      { error: "Too many scans from this connection. Please wait a moment and try again." },
      429,
      { "Retry-After": String(limit.retryAfterSeconds) },
    )
  }

  // ── Reject oversized bodies before buffering them ────────────────────────────
  const declaredLength = Number(req.headers.get("content-length") ?? "0")
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    return json({ error: "File too large. Maximum allowed size is 5 MB." }, 413)
  }

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return json({ error: "Invalid multipart form data." }, 400)
  }

  // ── Validate file ────────────────────────────────────────────────────────────
  const file = formData.get("file")
  if (!file || !(file instanceof Blob)) {
    return json({ error: "Missing required field: file." }, 400)
  }
  if (file.size === 0) {
    return json({ error: "Unsupported file type. Accepted: PNG, JPG, or WebP." }, 400)
  }
  if (file.size > MAX_FILE_BYTES) {
    return json({ error: "File too large. Maximum allowed size is 5 MB." }, 413)
  }

  // The declared MIME type is user-controlled, so the real bytes decide.
  let sniffed: ReturnType<typeof detectImageType>
  try {
    const head = new Uint8Array(await file.slice(0, SNIFF_BYTES).arrayBuffer())
    sniffed = detectImageType(head)
  } catch {
    return json({ error: "Could not read the uploaded file." }, 400)
  }
  if (!sniffed) {
    return json({ error: "Unsupported file type. Accepted: PNG, JPG, or WebP." }, 415)
  }

  // ── Validate mode ────────────────────────────────────────────────────────────
  const rawMode = formData.get("mode")
  const normalizedMode = typeof rawMode === "string" ? rawMode.toLowerCase().trim() : ""
  if (!VALID_MODES.has(normalizedMode)) {
    return json({ error: "Invalid review mode." }, 400)
  }
  const mode = normalizedMode as Mode

  // ── Run analysis (real AI or mock fallback) ──────────────────────────────────
  try {
    // The sniffed type is passed through so the model call describes the image
    // by its verified format rather than by the client's claim.
    const payload = await analyzeScreenshot(file, mode, sniffed)
    return json(payload, 200)
  } catch (err) {
    // Only the error's shape is logged. Error objects from an upload path can
    // carry request bodies, and a request body here is the user's screenshot.
    console.error(
      "[/api/analyze] unhandled_error",
      err instanceof Error ? err.name : typeof err,
    )
    return json({ error: "Analysis could not be completed. Please try again." }, 500)
  }
}

export async function GET() {
  return json({ error: "Method not allowed. Use POST." }, 405)
}
