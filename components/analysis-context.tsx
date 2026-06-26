"use client"

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { getMockResults, type MockConflict, type Mode } from "@/lib/mock-analysis"

export type { Mode } from "@/lib/mock-analysis"
export type AnalysisStatus = "idle" | "scanning" | "done"

type AnalysisContextValue = {
  mode: Mode
  setMode: (mode: Mode) => void
  status: AnalysisStatus
  selectedFile: File | null
  previewUrl: string | null
  fileName: string | null
  selectFile: (file: File) => void
  results: MockConflict[]
  runScan: () => void
  reset: () => void
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null)

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("General")
  const [status, setStatus] = useState<AnalysisStatus>("idle")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [results, setResults] = useState<MockConflict[]>([])
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const previewRef = useRef<string | null>(null)

  const selectFile = useCallback((file: File) => {
    // Revoke any previous object URL before creating a new one.
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    const url = URL.createObjectURL(file)
    previewRef.current = url
    setSelectedFile(file)
    setPreviewUrl(url)
    // A new upload invalidates any previous scan.
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("idle")
    setResults([])
  }, [])

  const runScan = useCallback(() => {
    if (!selectedFile) return
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("scanning")
    setResults([])
    // Frontend demo scan window (~2s). Mock results are deterministic per mode.
    timerRef.current = setTimeout(() => {
      setResults(getMockResults(mode))
      setStatus("done")
    }, 2000)
  }, [selectedFile, mode])

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("idle")
    setResults([])
  }, [])

  const handleSetMode = useCallback(
    (next: Mode) => {
      setMode(next)
      // Switching modes invalidates the current result set.
      if (status === "done") {
        setStatus("idle")
        setResults([])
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
  if (!ctx) {
    throw new Error("useAnalysis must be used within an AnalysisProvider")
  }
  return ctx
}
