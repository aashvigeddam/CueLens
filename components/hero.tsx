"use client"

import { useRef } from "react"
import { Upload, ScanSearch, ArrowRight, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAnalysis, type Mode } from "@/components/analysis-context"
import { MODE_LABELS } from "@/lib/analysis/types"
import { GooeyLoader } from "@/components/ui/loader-10"
import { GlassButton } from "@/components/ui/glass-button"
import { CognitiveShaderBackground } from "@/components/cognitive-shader-background"
import { InteractiveBrain } from "@/components/interactive-brain"

const modes: Mode[] = ["general", "finance", "medical"]

// ─── Scanning state card ───────────────────────────────────────────────────────

function ScanningCard({ mode }: { mode: Mode }) {
  return (
    <div
      className="glass-surface-strong rounded-2xl"
      role="status"
      aria-live="polite"
      aria-label={`Analyzing ${MODE_LABELS[mode].toLowerCase()} interface screenshot`}
    >
      {/* GooeyLoader displayed as in the provided demo */}
      <div className="flex min-h-[250px] w-full items-center justify-center">
        <GooeyLoader
          primaryColor="#f87171"
          secondaryColor="#fca5a5"
          borderColor="#e5e7eb"
        />
      </div>

      {/* Minimal secondary status text */}
      <p
        className="pb-4 text-center text-xs"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
          color: "rgba(34,27,22,0.42)",
        }}
      >
        Scanning interface…
      </p>
    </div>
  )
}

// ─── Hero ──────────────────────────────────────────────────────────────────────

export function Hero() {
  const { mode, setMode, status, fileName, selectFile, runScan, error } = useAnalysis()
  const inputRef = useRef<HTMLInputElement>(null)
  const isScanning = status === "scanning"

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) selectFile(file)
  }

  return (
    <section
      id="run"
      className="relative overflow-hidden px-6 pb-16 pt-24 sm:pb-24 sm:pt-28 lg:px-12"
      style={{ background: "var(--color-ivory)" }}
    >
      {/* Animated shader background — loads client-side, falls back to CSS */}
      <CognitiveShaderBackground />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

          {/* ─── Left column ─────────────────────────────────────────────── */}
          <div className="flex flex-col gap-7">

            {/* Eyebrow */}
            <div className="flex items-center gap-2">
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ background: "var(--color-coral)" }}
                aria-hidden="true"
              />
              <span
                className="text-[11px] tracking-[0.2em]"
                style={{
                  fontFamily: "var(--font-tanker), Impact, sans-serif",
                  color: "var(--color-coral)",
                }}
              >
                COGNITIVE UI REVIEW
              </span>
            </div>

            {/* Headline */}
            <h1
              className="text-balance text-4xl leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.5rem]"
              style={{
                fontFamily: "var(--font-coconat), Georgia, serif",
                color: "var(--color-ink)",
              }}
            >
              Find the moments where your UI sends the wrong signal.
            </h1>

            {/* Subtitle */}
            <p
              className="max-w-[480px] text-base leading-relaxed lg:text-lg"
              style={{
                fontFamily: "var(--font-elms), system-ui, sans-serif",
                color: "rgba(34,27,22,0.62)",
              }}
            >
              CueLens reviews screenshots for confusing cues in labels, colors,
              hierarchy, and warnings, helping teams and creators catch friction
              before users do.
            </p>

            {/* Upload card / scanning card */}
            {isScanning ? (
              <ScanningCard mode={mode} />
            ) : (
              <div className="glass-surface-strong rounded-2xl p-5 transition-shadow duration-200 hover:shadow-md">
                {/* File upload trigger */}
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed px-4 py-5 text-left transition-colors duration-150 hover:bg-[rgba(34,27,22,0.02)]"
                  style={{ borderColor: "rgba(34,27,22,0.13)" }}
                  aria-label="Click to upload interface screenshot"
                >
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: "rgba(232,93,79,0.1)" }}
                  >
                    {fileName ? (
                      <ScanSearch
                        className="size-4.5"
                        style={{ color: "var(--color-coral)" }}
                        aria-hidden="true"
                      />
                    ) : (
                      <Upload
                        className="size-4.5"
                        style={{ color: "var(--color-coral)" }}
                        aria-hidden="true"
                      />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    {fileName ? (
                      <span
                        className="block truncate text-sm font-medium"
                        style={{
                          fontFamily: "var(--font-elms), system-ui, sans-serif",
                          color: "var(--color-ink)",
                        }}
                      >
                        {fileName}
                      </span>
                    ) : (
                      <>
                        <span
                          className="block text-sm font-medium"
                          style={{
                            fontFamily: "var(--font-elms), system-ui, sans-serif",
                            color: "var(--color-ink)",
                          }}
                        >
                          Upload your UI screenshot
                        </span>
                        <span
                          className="mt-0.5 block text-xs"
                          style={{
                            fontFamily: "var(--font-elms), system-ui, sans-serif",
                            color: "rgba(34,27,22,0.42)",
                          }}
                        >
                          PNG, JPG, or WebP, any interface frame
                        </span>
                      </>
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

                {/* Mode pills */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {modes.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      aria-pressed={mode === m}
                      className="rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-150 hover:-translate-y-px"
                      style={{
                        fontFamily: "var(--font-elms), system-ui, sans-serif",
                        ...(mode === m
                          ? {
                              background:
                                "linear-gradient(135deg, rgba(232,93,79,0.4), rgba(192,86,46,0.22))",
                              backdropFilter: "blur(10px) saturate(140%)",
                              borderColor: "rgba(232,93,79,0.45)",
                              color: "#8F2D2D",
                              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.45)",
                            }
                          : {
                              background: "rgba(255,253,248,0.5)",
                              backdropFilter: "blur(6px)",
                              borderColor: "rgba(192,86,46,0.22)",
                              color: "rgba(34,27,22,0.56)",
                            }),
                      }}
                    >
                      {MODE_LABELS[m]}
                    </button>
                  ))}
                </div>

                {/* Run scan button */}
                <GlassButton
                  type="button"
                  onClick={runScan}
                  disabled={!fileName}
                  size="sm"
                  variant={fileName ? "warm" : "neutral"}
                  className="mt-4 block w-full"
                  contentClassName="flex items-center justify-center gap-2 py-3 text-sm font-semibold"
                  style={{ fontFamily: "var(--font-elms), system-ui, sans-serif" }}
                >
                  Run {MODE_LABELS[mode]} Scan
                  <ArrowRight className="size-4" aria-hidden="true" />
                </GlassButton>

                {/* Inline error message */}
                {error && (
                  <div
                    className="mt-3 flex items-start gap-2 rounded-lg px-3 py-2.5"
                    style={{ background: "rgba(232,93,79,0.07)", border: "1px solid rgba(232,93,79,0.18)" }}
                    role="alert"
                  >
                    <span
                      className="mt-0.5 size-3.5 shrink-0 select-none"
                      aria-hidden="true"
                      style={{ color: "var(--color-coral)" }}
                    >
                      ✕
                    </span>
                    <p
                      className="text-xs leading-relaxed"
                      style={{
                        fontFamily: "var(--font-elms), system-ui, sans-serif",
                        color: "rgba(34,27,22,0.72)",
                      }}
                    >
                      {error}
                    </p>
                  </div>
                )}

                {/* Medical disclaimer — subtle warm style */}
                {mode === "medical" && (
                  <div
                    className="mt-3 flex items-start gap-2 rounded-lg px-3 py-2.5"
                    style={{ background: "rgba(143,45,45,0.06)" }}
                  >
                    <ShieldAlert
                      className="mt-0.5 size-3.5 shrink-0"
                      style={{ color: "var(--color-oxblood)" }}
                      aria-hidden="true"
                    />
                    <p
                      className="text-xs leading-relaxed"
                      style={{
                        fontFamily: "var(--font-elms), system-ui, sans-serif",
                        color: "rgba(143,45,45,0.75)",
                      }}
                    >
                      Medical mode produces draft use-error review entries only.
                      Not a regulatory submission tool.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ─── Right column: interactive brain ─────────────────────────── */}
          <InteractiveBrain isScanning={isScanning} />
        </div>
      </div>
    </section>
  )
}
