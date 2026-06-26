"use client"

import { useEffect, useState } from "react"
import type { Mode } from "@/components/analysis-context"

const baseStatuses = [
  "Reading visible text cues",
  "Sampling nearby color signals",
  "Comparing semantic and visual meaning",
  "Checking mode-specific review rules",
  "Preparing human-review flags",
]

const modeStatus: Record<Mode, string> = {
  General: "Reviewing general interface signal conflicts…",
  Finance: "Reviewing high-friction financial action cues…",
  Medical: "Preparing draft use-error review entries…",
}

export function LoadingStatusText({ mode }: { mode: Mode }) {
  const statuses = [...baseStatuses, modeStatus[mode]]
  const [index, setIndex] = useState(0)

  useEffect(() => {
    setIndex(0)
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % statuses.length)
    }, 520)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-foreground">
        Scanning screenshot for conflicting UI signals…
      </p>
      <p
        key={index}
        className="cuelens-status-in text-xs text-muted-foreground"
        aria-live="polite"
      >
        {statuses[index]}
      </p>
    </div>
  )
}
