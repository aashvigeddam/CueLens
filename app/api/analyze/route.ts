import { NextRequest, NextResponse } from "next/server"
import type { Mode } from "@/lib/analysis/types"
import { analyzeScreenshot } from "@/lib/analysis/analyze-screenshot"

const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
])

const VALID_MODES = new Set<string>(["general", "finance", "medical"])

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

export async function POST(req: NextRequest) {
  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 })
  }

  // ── Validate file ────────────────────────────────────────────────────────────
  const file = formData.get("file")
  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: "Missing required field: file." }, { status: 400 })
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: `Unsupported file type: ${file.type}. Accepted: image/png, image/jpeg, image/webp.` },
      { status: 400 },
    )
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: `File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed size is 5 MB.` },
      { status: 400 },
    )
  }

  // ── Validate mode ────────────────────────────────────────────────────────────
  const rawMode = formData.get("mode")
  const normalizedMode = typeof rawMode === "string" ? rawMode.toLowerCase() : ""
  if (!VALID_MODES.has(normalizedMode)) {
    return NextResponse.json(
      { error: `Invalid mode: "${rawMode}". Accepted: general, finance, medical.` },
      { status: 400 },
    )
  }
  const mode = normalizedMode as Mode

  // ── Run analysis (real AI or mock fallback) ──────────────────────────────────
  try {
    const payload = await analyzeScreenshot(file as Blob, mode)
    return NextResponse.json(payload, { status: 200 })
  } catch (err) {
    console.error("[/api/analyze]", err)
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed. Use POST." }, { status: 405 })
}
