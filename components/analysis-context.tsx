"use client"

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react"
import type { AnalysisResult, AnalysisPayload, Mode } from "@/lib/analysis/types"

export type { Mode } from "@/lib/analysis/types"
export type AnalysisStatus = "idle" | "scanning" | "done"

// ─── User-facing error messages ───────────────────────────────────────────────

function toUserMessage(status: number | null, serverMessage: string | null): string {
  if (status === 413) {
    return "This image is too large. Upload a PNG, JPG, or WebP under 5 MB."
  }
  if (status === 415) {
    return "Unsupported file type. Upload a PNG, JPG, or WebP screenshot."
  }
  if (status === 429) {
    return "That is a lot of scans in a short time. Please wait a moment and try again."
  }
  // The server sends fixed strings only, never reflected user input.
  if (status !== null && status >= 400 && status < 500 && serverMessage) {
    return serverMessage
  }
  return "Analysis could not be completed. Please try again."
}

type AnalysisContextValue = {
  mode: Mode
  setMode: (mode: Mode) => void
  status: AnalysisStatus
  selectedFile: File | null
  previewUrl: string | null
  fileName: string | null
  selectFile: (file: File) => void
  results: AnalysisResult[]
  /** Mode-level disclaimer; null for General, non-null for Finance & Medical. */
  disclaimer: string | null
  /** User-facing error message; null when no error. */
  error: string | null
  runScan: () => void
  reset: () => void
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null)

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("general")
  const [status, setStatus] = useState<AnalysisStatus>("idle")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [results, setResults] = useState<AnalysisResult[]>([])
  const [disclaimer, setDisclaimer] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const previewRef = useRef<string | null>(null)

  const selectFile = useCallback((file: File) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    const url = URL.createObjectURL(file)
    previewRef.current = url
    setSelectedFile(file)
    setPreviewUrl(url)
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("idle")
    setResults([])
    setDisclaimer(null)
    setError(null)
  }, [])

  const runScan = useCallback(async () => {
    if (!selectedFile) return
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("scanning")
    setResults([])
    setDisclaimer(null)
    setError(null)

    const MIN_MS = 2000
    const start = Date.now()

    try {
      const body = new FormData()
      body.append("file", selectedFile)
      body.append("mode", mode)

      const res = await fetch("/api/analyze", { method: "POST", body })

      // Enforce minimum scan duration so the amber animation always plays.
      const elapsed = Date.now() - start
      if (elapsed < MIN_MS) {
        await new Promise<void>((r) => {
          timerRef.current = setTimeout(r, MIN_MS - elapsed)
        })
      }

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        const serverMsg = typeof data?.error === "string" ? data.error : null
        console.error("[runScan]", serverMsg ?? `HTTP ${res.status}`)
        setError(toUserMessage(res.status, serverMsg))
        setStatus("idle")
        return
      }

      const payload = data as AnalysisPayload
      setResults(payload.results)
      setDisclaimer(payload.disclaimer)
      setStatus("done")
    } catch (err) {
      console.error("[runScan]", err)
      const elapsed = Date.now() - start
      if (elapsed < MIN_MS) {
        await new Promise<void>((r) => {
          timerRef.current = setTimeout(r, MIN_MS - elapsed)
        })
      }
      setError("Analysis could not be completed. Please try again.")
      setStatus("idle")
    }
  }, [selectedFile, mode])

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("idle")
    setResults([])
    setDisclaimer(null)
    setError(null)
  }, [])

  const handleSetMode = useCallback(
    (next: Mode) => {
      setMode(next)
      if (status === "done") {
        setStatus("idle")
        setResults([])
        setDisclaimer(null)
      }
    },
    [status],
  )

  return (
    <AnalysisContext.Provider
      value={{
        mode,
        setMode: handleSetMode,
        status,
        selectedFile,
        previewUrl,
        fileName: selectedFile?.name ?? null,
        selectFile,
        results,
        disclaimer,
        error,
        runScan,
        reset,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  )
}

export function useAnalysis() {
  const ctx = useContext(AnalysisContext)
  if (!ctx) throw new Error("useAnalysis must be used within an AnalysisProvider")
  return ctx
}
