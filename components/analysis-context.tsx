"use client"

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react"
import type { AnalysisResult, Mode } from "@/lib/analysis/types"
import { getMockPayload } from "@/lib/analysis/mock-results"

export type { Mode } from "@/lib/analysis/types"
export type AnalysisStatus = "idle" | "scanning" | "done"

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
  runScan: () => void
  reset: () => void
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null)

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("General")
  const [status, setStatus] = useState<AnalysisStatus>("idle")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [results, setResults] = useState<AnalysisResult[]>([])
  const [disclaimer, setDisclaimer] = useState<string | null>(null)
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
  }, [])

  const runScan = useCallback(() => {
    if (!selectedFile) return
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("scanning")
    setResults([])
    setDisclaimer(null)
    timerRef.current = setTimeout(() => {
      const payload = getMockPayload(mode)
      setResults(payload.results)
      setDisclaimer(payload.disclaimer)
      setStatus("done")
    }, 2000)
  }, [selectedFile, mode])

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("idle")
    setResults([])
    setDisclaimer(null)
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
