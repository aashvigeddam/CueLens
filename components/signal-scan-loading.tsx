"use client"

import { useMemo } from "react"
import { ScanSearch } from "lucide-react"
import { LoadingStatusText } from "@/components/loading-status-text"
import type { Mode } from "@/lib/mock-analysis"

const COLS = 18
const ROWS = 9

export function SignalScanLoading({ mode }: { mode: Mode }) {
  const cells = useMemo(() => {
    const total = COLS * ROWS
    return Array.from({ length: total }, (_, i) => {
      const col = i % COLS
      const row = Math.floor(i / COLS)
      // Stagger by diagonal distance so the glow sweeps across the grid.
      const delay = (col + row) * 0.06 + Math.random() * 0.25
      const peak = 0.45 + Math.random() * 0.5
      return { delay, peak }
    })
  }, [])

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-primary/25 bg-card/60 p-4 ring-1 ring-white/5"
      role="status"
      aria-live="polite"
      aria-label="Scanning screenshot for conflicting UI signals"
    >
      {/* Heatmap canvas */}
      <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-[oklch(0.14_0.03_265)]">
        {/* drifting highlight */}
        <div
          aria-hidden="true"
          className="cuelens-drift pointer-events-none absolute -inset-6 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(220px 160px at 35% 40%, oklch(0.7 0.2 285 / 0.5), transparent 70%), radial-gradient(200px 150px at 70% 60%, oklch(0.65 0.21 255 / 0.45), transparent 70%)",
          }}
        />

        {/* cell grid */}
        <div
          className="absolute inset-2 grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${COLS}, 1fr)`,
            gridTemplateRows: `repeat(${ROWS}, 1fr)`,
          }}
        >
          {cells.map((cell, i) => (
            <span
              key={i}
              className="cuelens-cell block size-full"
              style={
                {
                  animationDelay: `${cell.delay}s`,
                  "--cell-peak": cell.peak,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* pulsing marker dots */}
        {[
          { top: "26%", left: "30%", delay: "0s" },
          { top: "58%", left: "64%", delay: "0.4s" },
          { top: "72%", left: "40%", delay: "0.8s" },
        ].map((dot, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_14px_3px] shadow-accent/60"
            style={{
              top: dot.top,
              left: dot.left,
              animation: "cuelens-cell 1.6s ease-in-out infinite",
              animationDelay: dot.delay,
            }}
          />
        ))}

        {/* scanning sweep */}
        <div
          aria-hidden="true"
          className="cuelens-scanline pointer-events-none absolute inset-x-0 top-0 h-12"
          style={{
            background:
              "linear-gradient(to bottom, transparent, oklch(0.78 0.16 270 / 0.28) 60%, oklch(0.85 0.14 280 / 0.55))",
            boxShadow: "0 1px 12px 2px oklch(0.78 0.16 275 / 0.45)",
          }}
        />

        {/* soft vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: "inset 0 0 60px 8px oklch(0.12 0.03 265 / 0.8)",
          }}
        />
      </div>

      {/* Status row */}
      <div className="mt-4 flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/25">
          <ScanSearch className="size-4.5 animate-pulse text-primary" aria-hidden="true" />
        </span>
        <LoadingStatusText mode={mode} />
      </div>

      {/* Indeterminate shimmer bar (no fake percentages) */}
      <div className="relative mt-4 h-1 overflow-hidden rounded-full bg-secondary/60">
        <div
          aria-hidden="true"
          className="cuelens-shimmer absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent"
        />
      </div>
    </div>
  )
}
