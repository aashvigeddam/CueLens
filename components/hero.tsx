"use client"

import { useRef } from "react"
import { ScanSearch, Upload, ArrowRight, ShieldAlert, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAnalysis, type Mode } from "@/components/analysis-context"
import { HeatmapLoading } from "@/components/heatmap-loading"

const modes: Mode[] = ["General", "Finance", "Medical"]

export function Hero() {
  const { mode, setMode, status, fileName, setFileName, runScan, reset } =
    useAnalysis()
  const inputRef = useRef<HTMLInputElement>(null)
  const isScanning = status === "scanning"

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      if (status === "done") reset()
    }
  }

  return (
    <section id="run" className="relative px-4 pt-16 pb-10 sm:px-6 sm:pt-24">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
          <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_2px] shadow-primary/60" />
          Cognitive UI Review Prototype
        </div>

        {/* Headline */}
        <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
          Find UI signals that{" "}
          <span className="bg-gradient-to-r from-[oklch(0.72_0.18_258)] via-[oklch(0.7_0.2_300)] to-[oklch(0.72_0.18_258)] bg-clip-text text-transparent">
            fight each other.
          </span>
        </h1>

        {/* Subheadline */}
        <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Upload an interface screenshot and review potential semantic-visual
          conflicts across general, financial, and medical-device contexts.
        </p>

        {/* Upload box */}
        <div className="mt-9 w-full">
          <div className="group relative rounded-2xl border border-border bg-card/70 p-2 shadow-2xl shadow-primary/10 backdrop-blur-xl ring-1 ring-white/5">
            <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-r from-primary/20 via-transparent to-accent/20 opacity-60 blur-sm" />

            {isScanning ? (
              <div className="relative p-1">
                <HeatmapLoading mode={mode} />
              </div>
            ) : (
              <div className="relative flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex flex-1 items-center gap-3 rounded-xl px-3 py-3.5 text-left transition-colors hover:bg-secondary/40"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/25">
                    {fileName ? (
                      <ScanSearch className="size-4.5 text-primary" aria-hidden="true" />
                    ) : (
                      <Upload className="size-4.5 text-primary" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 truncate text-sm">
                    {fileName ? (
                      <span className="text-foreground">
                        Selected:{" "}
                        <span className="font-medium text-primary">{fileName}</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">
                        Upload screenshot…
                      </span>
                    )}
                  </span>
                </button>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  className="sr-only"
                  aria-label="Upload interface screenshot"
                />

                <button
                  type="button"
                  onClick={runScan}
                  disabled={!fileName}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Run
                  <ArrowRight className="size-4" aria-hidden="true" />
                  {mode}
                </button>
              </div>
            )}
          </div>

          {/* Scanning button-state hint */}
          {isScanning && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-foreground">
              <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
              Scanning…
            </div>
          )}

          {/* Mode pills */}
          <div className="mt-4 flex items-center justify-center gap-2">
            {modes.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                disabled={isScanning}
                aria-pressed={mode === m}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-50",
                  mode === m
                    ? "border-primary/40 bg-primary/15 text-foreground"
                    : "border-border bg-card/40 text-muted-foreground hover:text-foreground",
                )}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Medical disclaimer */}
          {mode === "Medical" && (
            <div className="mx-auto mt-4 flex max-w-xl items-start gap-3 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-left">
              <ShieldAlert
                className="mt-0.5 size-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                This mode formats potential conflicts as draft use-error review
                entries. It is not a regulatory submission tool and does not
                establish FDA or IEC compliance.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
