"use client"

import { useRef } from "react"
import { Upload, ScanSearch, ArrowRight, ShieldAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAnalysis, type Mode } from "@/components/analysis-context"

const modes: Mode[] = ["General", "Finance", "Medical"]

// ─── Brain placeholder ─────────────────────────────────────────────────────────

const SIGNAL_POINTS = [
  { cx: 108, cy: 118, color: "var(--color-coral)",  r: 5,   delay: "0s"   },
  { cx: 212, cy: 108, color: "var(--color-amber)",  r: 4,   delay: "0.4s" },
  { cx: 88,  cy: 170, color: "var(--color-amber)",  r: 3.5, delay: "0.8s" },
  { cx: 232, cy: 162, color: "var(--color-coral)",  r: 4,   delay: "0.2s" },
  { cx: 160, cy: 198, color: "var(--color-coral)",  r: 3,   delay: "1.0s" },
  { cx: 148, cy: 76,  color: "var(--color-amber)",  r: 3,   delay: "0.6s" },
]

function BrainPlaceholder() {
  return (
    <div
      className="relative flex h-full min-h-[480px] flex-col overflow-hidden rounded-2xl border p-6 lg:min-h-[560px]"
      style={{
        background: "var(--color-bone)",
        borderColor: "rgba(34,27,22,0.08)",
        boxShadow:
          "0 2px 24px rgba(34,27,22,0.06), inset 0 1px 0 rgba(255,255,255,0.85)",
      }}
    >
      {/* Ambient glow layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(300px 220px at 50% 52%, rgba(232,93,79,0.07), transparent 70%), " +
            "radial-gradient(220px 180px at 72% 28%, rgba(244,185,66,0.07), transparent 70%)",
        }}
      />

      {/* Label */}
      <p
        className="relative z-10 text-[10px] tracking-[0.22em]"
        style={{
          fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
          color: "var(--color-coral)",
        }}
      >
        INTERACTIVE COGNITION MAP
      </p>

      {/* Brain SVG — floats gently via cuelens-drift */}
      <div className="cuelens-drift relative z-10 mx-auto mt-4 flex flex-1 items-center">
        <svg
          viewBox="0 0 320 260"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full max-h-64"
          aria-hidden="true"
        >
          {/*
            Both hemisphere paths close back to (160,40) via a straight line,
            which lands exactly on the midline — creating proper closed lobe shapes.
          */}

          {/* Left hemisphere */}
          <path
            d="M160 40 C118 38, 70 54, 58 94 C44 134, 56 176, 90 202 C114 222, 142 228, 160 226 Z"
            fill="rgba(255,253,248,0.75)"
            stroke="var(--color-ink)"
            strokeWidth="1.4"
            strokeOpacity="0.16"
          />

          {/* Right hemisphere */}
          <path
            d="M160 40 C202 38, 250 54, 262 94 C276 134, 264 176, 230 202 C206 222, 178 228, 160 226 Z"
            fill="rgba(255,253,248,0.75)"
            stroke="var(--color-ink)"
            strokeWidth="1.4"
            strokeOpacity="0.16"
          />

          {/* Midline groove */}
          <line
            x1="160" y1="44" x2="160" y2="222"
            stroke="var(--color-ink)"
            strokeWidth="0.8"
            strokeOpacity="0.1"
            strokeDasharray="5 4"
          />

          {/* Sulci — left lobe */}
          <path d="M96 96 C108 85, 128 89, 138 100"   stroke="var(--color-ink)" strokeWidth="1" strokeOpacity="0.13" strokeLinecap="round"/>
          <path d="M82 132 C96 120, 118 124, 126 136"  stroke="var(--color-ink)" strokeWidth="1" strokeOpacity="0.13" strokeLinecap="round"/>
          <path d="M84 168 C98 157, 118 161, 126 172"  stroke="var(--color-ink)" strokeWidth="1" strokeOpacity="0.13" strokeLinecap="round"/>

          {/* Sulci — right lobe */}
          <path d="M224 96 C212 85, 192 89, 182 100"   stroke="var(--color-ink)" strokeWidth="1" strokeOpacity="0.13" strokeLinecap="round"/>
          <path d="M238 132 C224 120, 202 124, 194 136" stroke="var(--color-ink)" strokeWidth="1" strokeOpacity="0.13" strokeLinecap="round"/>
          <path d="M236 168 C222 157, 202 161, 194 172" stroke="var(--color-ink)" strokeWidth="1" strokeOpacity="0.13" strokeLinecap="round"/>

          {/* Signal connection threads */}
          <line x1="108" y1="118" x2="212" y2="108" stroke="var(--color-coral)" strokeWidth="0.7" strokeOpacity="0.2"/>
          <line x1="108" y1="118" x2="160" y2="198" stroke="var(--color-amber)" strokeWidth="0.7" strokeOpacity="0.2"/>
          <line x1="212" y1="108" x2="232" y2="162" stroke="var(--color-amber)" strokeWidth="0.7" strokeOpacity="0.2"/>
          <line x1="148" y1="76"  x2="108" y2="118" stroke="var(--color-coral)" strokeWidth="0.7" strokeOpacity="0.15"/>

          {/* Signal points */}
          {SIGNAL_POINTS.map((pt, i) => (
            <g key={i}>
              <circle
                cx={pt.cx} cy={pt.cy} r={pt.r * 3.2}
                fill={pt.color} fillOpacity="0.11"
                className="animate-pulse"
                style={{ animationDelay: pt.delay, animationDuration: "2.2s" }}
              />
              <circle
                cx={pt.cx} cy={pt.cy} r={pt.r}
                fill={pt.color} fillOpacity="0.88"
                className="animate-pulse"
                style={{ animationDelay: pt.delay, animationDuration: "2.2s" }}
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Bottom actions */}
      <div className="relative z-10 mt-6 flex flex-col gap-3">
        <button
          type="button"
          className="self-start rounded-full border px-5 py-2 text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0"
          style={{
            fontFamily: "var(--font-proza-libre), sans-serif",
            borderColor: "var(--color-coral)",
            color: "var(--color-coral)",
          }}
        >
          Explore the brain
        </button>
        <p
          className="max-w-xs text-xs leading-relaxed"
          style={{
            fontFamily: "var(--font-proza-libre), sans-serif",
            color: "rgba(34,27,22,0.42)",
          }}
        >
          Hover regions to learn how perception, language, and attention shape
          interface review.
        </p>
      </div>
    </div>
  )
}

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
          Analyzing {mode.toLowerCase()} interface…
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
  const { mode, setMode, status, fileName, selectFile, runScan } = useAnalysis()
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
      {/* Page-level ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(640px 420px at 8% 18%, rgba(232,93,79,0.07), transparent 70%), " +
            "radial-gradient(520px 360px at 92% 82%, rgba(244,185,66,0.06), transparent 70%)",
        }}
      />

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
                      {m}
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
                  Run {mode} Scan
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>

                {/* Medical disclaimer — subtle warm style */}
                {mode === "Medical" && (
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

          {/* ─── Right column: brain placeholder ─────────────────────────── */}
          <BrainPlaceholder />
        </div>
      </div>
    </section>
  )
}
