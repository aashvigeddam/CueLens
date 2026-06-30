"use client"

import { useRef } from "react"
import { Upload, ScanSearch, ArrowRight, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAnalysis, type Mode } from "@/components/analysis-context"
import { MODE_LABELS } from "@/lib/analysis/types"
import { CognitiveShaderBackground } from "@/components/cognitive-shader-background"
import { InteractiveBrain } from "@/components/interactive-brain"

const modes: Mode[] = ["general", "finance", "medical"]

// ─── Scanning state card ───────────────────────────────────────────────────────

function ScanningCard({ mode }: { mode: Mode }) {
  return (
    <div
      className="flex flex-col gap-5 rounded-2xl border p-5"
      style={{
        background: "var(--color-bone)",
        borderColor: "rgba(34,27,22,0.1)",
      }}
      role="status"
      aria-live="polite"
      aria-label="Analyzing screenshot for conflicting UI signals"
    >
      {/* Pulsing dots + label */}
      <div className="flex items-center gap-3">
        <span className="flex gap-1.5" aria-hidden="true">
          {[0, 0.22, 0.44].map((delay, i) => (
            <span
              key={i}
              className="block size-2 rounded-full animate-pulse"
              style={{
                background: i % 2 === 0 ? "var(--color-coral)" : "var(--color-amber)",
                animationDelay: `${delay}s`,
                animationDuration: "1.6s",
              }}
            />
          ))}
        </span>
        <span
          className="text-sm font-medium"
          style={{
            fontFamily: "var(--font-proza-libre), sans-serif",
            color: "var(--color-ink)",
          }}
        >
          Analyzing {MODE_LABELS[mode].toLowerCase()} interface…
        </span>
      </div>

      {/* Warm shimmer progress bar */}
      <div
        className="relative h-1.5 overflow-hidden rounded-full"
        style={{ background: "rgba(34,27,22,0.07)" }}
      >
        <div
          aria-hidden="true"
          className="cuelens-shimmer absolute inset-y-0 w-1/3 rounded-full"
          style={{
            background:
              "linear-gradient(to right, transparent, var(--color-coral), transparent)",
          }}
        />
      </div>

      {/* Detail text */}
      <p
        className="text-xs leading-relaxed"
        style={{
          fontFamily: "var(--font-proza-libre), sans-serif",
          color: "rgba(34,27,22,0.48)",
        }}
      >
        Reviewing for{" "}
        <span style={{ color: "var(--color-coral)" }}>color conventions</span>,{" "}
        <span style={{ color: "var(--color-amber)" }}>spatial grouping</span>, and
        response priming conflicts.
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
      className="relative overflow-hidden px-6 py-16 sm:py-24 lg:px-12"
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
                  fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
                  color: "var(--color-coral)",
                }}
              >
                COGNITIVE UI REVIEW PROTOTYPE
              </span>
            </div>

            {/* Headline */}
            <h1
              className="text-balance text-4xl leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.5rem]"
              style={{
                fontFamily: "var(--font-kameron), serif",
                color: "var(--color-ink)",
              }}
            >
              See where your interface sends mixed signals.
            </h1>

            {/* Subtitle */}
            <p
              className="max-w-[480px] text-base leading-relaxed lg:text-lg"
              style={{
                fontFamily: "var(--font-proza-libre), sans-serif",
                color: "rgba(34,27,22,0.62)",
              }}
            >
              CueLens reviews UI screenshots for potential semantic-visual
              conflicts, helping teams spot confusing cues before they become
              user-facing friction.
            </p>

            {/* Upload card / scanning card */}
            {isScanning ? (
              <ScanningCard mode={mode} />
            ) : (
              <div
                className="rounded-2xl border p-5 transition-shadow duration-200 hover:shadow-md"
                style={{
                  background: "var(--color-bone)",
                  borderColor: "rgba(34,27,22,0.1)",
                  boxShadow:
                    "0 2px 18px rgba(34,27,22,0.05), inset 0 1px 0 rgba(255,255,255,0.9)",
                }}
              >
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
                          fontFamily: "var(--font-proza-libre), sans-serif",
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
                            fontFamily: "var(--font-proza-libre), sans-serif",
                            color: "var(--color-ink)",
                          }}
                        >
                          Upload your UI screenshot
                        </span>
                        <span
                          className="mt-0.5 block text-xs"
                          style={{
                            fontFamily: "var(--font-proza-libre), sans-serif",
                            color: "rgba(34,27,22,0.42)",
                          }}
                        >
                          PNG, JPG, WebP — any interface frame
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
                        fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
                        ...(mode === m
                          ? {
                              background: "var(--color-coral)",
                              borderColor: "var(--color-coral)",
                              color: "#ffffff",
                            }
                          : {
                              background: "transparent",
                              borderColor: "rgba(34,27,22,0.18)",
                              color: "rgba(34,27,22,0.56)",
                            }),
                      }}
                    >
                      {MODE_LABELS[m]}
                    </button>
                  ))}
                </div>

                {/* Run scan button */}
                <button
                  type="button"
                  onClick={runScan}
                  disabled={!fileName}
                  className={cn(
                    "mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all duration-150",
                    fileName
                      ? "hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:shadow-md"
                      : "cursor-not-allowed",
                  )}
                  style={{
                    fontFamily: "var(--font-proza-libre), sans-serif",
                    ...(fileName
                      ? {
                          background: "var(--color-coral)",
                          color: "#ffffff",
                          boxShadow: "0 4px 16px rgba(232,93,79,0.28)",
                        }
                      : {
                          background: "rgba(34,27,22,0.07)",
                          color: "rgba(34,27,22,0.32)",
                        }),
                  }}
                >
                  Run {MODE_LABELS[mode]} Scan
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>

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
                        fontFamily: "var(--font-proza-libre), sans-serif",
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
                        fontFamily: "var(--font-proza-libre), sans-serif",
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
