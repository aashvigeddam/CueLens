import { NextRequest, NextResponse } from "next/server"
import type { Mode } from "@/lib/analysis/types"
import { getMockPayload } from "@/lib/analysis/mock-results"

const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
])

const VALID_MODES = new Set<string>(["General", "Finance", "Medical"])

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

  // ── Validate mode ────────────────────────────────────────────────────────────
  const rawMode = formData.get("mode")
  if (typeof rawMode !== "string" || !VALID_MODES.has(rawMode)) {
    return NextResponse.json(
      { error: `Invalid mode: "${rawMode}". Accepted: General, Finance, Medical.` },
      { status: 400 },
    )
  }
  const mode = rawMode as Mode

  // ── Return mock payload ──────────────────────────────────────────────────────
  try {
    const payload = getMockPayload(mode)
    return NextResponse.json(payload, { status: 200 })
  } catch (err) {
    console.error("[/api/analyze]", err)
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed. Use POST." }, { status: 405 })
}
