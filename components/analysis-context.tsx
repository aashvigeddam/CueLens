"use client"

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react"

export type Mode = "General" | "Finance" | "Medical"
export type AnalysisStatus = "idle" | "scanning" | "done"

type AnalysisContextValue = {
  mode: Mode
  setMode: (mode: Mode) => void
  status: AnalysisStatus
  fileName: string | null
  setFileName: (name: string | null) => void
  runScan: () => void
  reset: () => void
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null)

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("General")
  const [status, setStatus] = useState<AnalysisStatus>("idle")
  const [fileName, setFileName] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const runScan = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("scanning")
    // Frontend demo scan window: ~1.5–2.5s
    const duration = 1800 + Math.random() * 700
    timerRef.current = setTimeout(() => setStatus("done"), duration)
  }, [])

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setStatus("idle")
  }, [])

  const handleSetMode = useCallback((next: Mode) => {
    setMode(next)
  }, [])

  return (
    <AnalysisContext.Provider
      value={{
        mode,
        setMode: handleSetMode,
        status,
        fileName,
        setFileName,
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
