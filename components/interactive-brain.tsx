"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import dynamic from "next/dynamic"

// Dynamically import the 3D canvas so it never runs on the server
const Brain3D = dynamic(
  () => import("@/components/brain-3d").then((m) => ({ default: m.Brain3D })),
  { ssr: false, loading: () => <Brain2DFallback /> }
)

// ─── 2D image fallback ─────────────────────────────────────────────────────────

function Brain2DFallback() {
  return (
    <div
      className="flex items-center justify-center"
      style={{ width: "100%", height: 300 }}
    >
      <Image
        src="/cuelens-brain.webp"
        alt="Side-view anatomical brain illustration"
        width={480}
        height={380}
        className="h-auto w-full object-contain"
        style={{
          maxHeight: 280,
          animation: "cuelens-drift 6s ease-in-out infinite",
        }}
        priority
      />
    </div>
  )
}

// ─── Zoom controls ────────────────────────────────────────────────────────────

const SCALE_MIN = 0.35
const SCALE_MAX = 0.85
const SCALE_DEFAULT = 0.57
const SCALE_STEP = 0.08

interface ZoomControlsProps {
  value: number
  onChange: (v: number) => void
}

function ZoomControls({ value, onChange }: ZoomControlsProps) {
  const atMin = value <= SCALE_MIN
  const atMax = value >= SCALE_MAX
  const isDefault = Math.abs(value - SCALE_DEFAULT) < 0.005

  const btnBase: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    borderRadius: "50%",
    border: "1px solid rgba(34,27,22,0.14)",
    background: "#FFFDF8",
    cursor: "pointer",
    fontSize: 16,
    lineHeight: 1,
    fontFamily: "var(--font-proza-libre), sans-serif",
    color: "#221B16",
    transition: "border-color 0.15s, color 0.15s, background 0.15s",
    userSelect: "none",
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      {/* − button */}
      <button
        type="button"
        aria-label="Shrink brain"
        disabled={atMin}
        onClick={() => onChange(Math.max(SCALE_MIN, value - SCALE_STEP))}
        style={{
          ...btnBase,
          opacity: atMin ? 0.32 : 1,
          cursor: atMin ? "not-allowed" : "pointer",
        }}
        onMouseEnter={(e) => {
          if (!atMin) {
            (e.currentTarget as HTMLButtonElement).style.borderColor = "#F4B942"
            ;(e.currentTarget as HTMLButtonElement).style.color = "#E85D4F"
          }
        }}
        onMouseLeave={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(34,27,22,0.14)"
          ;(e.currentTarget as HTMLButtonElement).style.color = "#221B16"
        }}
      >
        −
      </button>

      {/* Slider */}
      <input
        type="range"
        min={SCALE_MIN}
        max={SCALE_MAX}
        step={0.01}
        value={value}
        aria-label="Brain size"
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: 72,
          accentColor: "#E85D4F",
          cursor: "pointer",
        }}
      />

      {/* + button */}
      <button
        type="button"
        aria-label="Enlarge brain"
        disabled={atMax}
        onClick={() => onChange(Math.min(SCALE_MAX, value + SCALE_STEP))}
        style={{
          ...btnBase,
          opacity: atMax ? 0.32 : 1,
          cursor: atMax ? "not-allowed" : "pointer",
        }}
        onMouseEnter={(e) => {
          if (!atMax) {
            (e.currentTarget as HTMLButtonElement).style.borderColor = "#F4B942"
            ;(e.currentTarget as HTMLButtonElement).style.color = "#E85D4F"
          }
        }}
        onMouseLeave={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(34,27,22,0.14)"
          ;(e.currentTarget as HTMLButtonElement).style.color = "#221B16"
        }}
      >
        +
      </button>

      {/* Reset dot — only visible when not at default */}
      {!isDefault && (
        <button
          type="button"
          aria-label="Reset brain size"
          onClick={() => onChange(SCALE_DEFAULT)}
          title="Reset size"
          style={{
            ...btnBase,
            width: 22,
            height: 22,
            fontSize: 9,
            letterSpacing: "0.05em",
            fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
            color: "rgba(34,27,22,0.45)",
            borderColor: "rgba(34,27,22,0.10)",
          }}
        >
          ↺
        </button>
      )}
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

interface InteractiveBrainProps {
  isScanning?: boolean
}

export function InteractiveBrain({ isScanning = false }: InteractiveBrainProps) {
  const [exploreMode, setExploreMode] = useState(false)
  const [webglOk, setWebglOk] = useState<boolean | null>(null)
  const [brainScale, setBrainScale] = useState(SCALE_DEFAULT)

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("webgl2") || canvas.getContext("webgl")
      setWebglOk(!!ctx)
    } catch {
      setWebglOk(false)
    }
  }, [])

  return (
    <div
      className="relative flex h-full min-h-[520px] flex-col overflow-hidden rounded-2xl border lg:min-h-[580px]"
      style={{
        background: exploreMode
          ? "linear-gradient(160deg, #FFFDF8 60%, rgba(255,216,184,0.18) 100%)"
          : "var(--color-bone)",
        borderColor: "rgba(34,27,22,0.08)",
        boxShadow:
          "0 2px 24px rgba(34,27,22,0.06), inset 0 1px 0 rgba(255,255,255,0.85)",
        transition: "background 0.4s ease",
      }}
    >
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(340px 240px at 55% 42%, rgba(255,216,184,0.28), transparent 70%), " +
            "radial-gradient(220px 180px at 72% 22%, rgba(244,185,66,0.09), transparent 70%)",
        }}
      />

      {/* Scanning coral ring glow */}
      {isScanning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 44%, rgba(232,93,79,0.10), transparent 70%)",
            animation: "cuelens-cell 1.8s ease-in-out infinite",
          }}
        />
      )}

      {/* Label row — label left, zoom controls right */}
      <div className="relative z-10 flex items-center justify-between p-5 pb-0">
        <p
          className="text-[10px] tracking-[0.22em]"
          style={{
            fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
            color: "var(--color-coral)",
          }}
        >
          INTERACTIVE COGNITION MAP
        </p>

        {webglOk && (
          <ZoomControls value={brainScale} onChange={setBrainScale} />
        )}
      </div>

      {/* 3D canvas area */}
      <div className="relative z-10 flex-1 px-2">
        {webglOk === null ? (
          <div style={{ height: exploreMode ? 340 : 300 }} />
        ) : webglOk ? (
          <Brain3D
            isScanning={isScanning}
            exploreMode={exploreMode}
            brainScale={brainScale}
          />
        ) : (
          <Brain2DFallback />
        )}
      </div>

      {/* Bottom: explore button + info card */}
      <div className="relative z-10 flex flex-col gap-3 p-5 pt-3">
        <button
          type="button"
          onClick={() => setExploreMode((v) => !v)}
          className="self-start rounded-full border px-5 py-2 text-xs font-medium transition-all hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0"
          style={{
            fontFamily: "var(--font-proza-libre), sans-serif",
            borderColor: "var(--color-coral)",
            color: "var(--color-coral)",
            background: exploreMode ? "rgba(232,93,79,0.08)" : "transparent",
            transition: "background 0.2s ease",
          }}
        >
          {exploreMode ? "Exit explore" : "Explore the brain"}
        </button>

        {/* Info card */}
        <div
          style={{
            minHeight: 66,
            background: "rgba(34,27,22,0.03)",
            borderRadius: 12,
            border: "1px solid rgba(34,27,22,0.07)",
            padding: "10px 14px",
          }}
        >
          {exploreMode ? (
            <>
              <p
                className="text-[11px] font-semibold tracking-wide"
                style={{
                  fontFamily: "var(--font-kameron), serif",
                  color: "var(--color-ink)",
                  marginBottom: 4,
                }}
              >
                Drag to rotate
              </p>
              <p
                className="text-[11px] leading-relaxed"
                style={{
                  fontFamily: "var(--font-proza-libre), sans-serif",
                  color: "rgba(34,27,22,0.52)",
                }}
              >
                Rotate the brain and explore how perception, attention, and
                meaning shape interface review.
              </p>
            </>
          ) : (
            <p
              className="text-xs leading-relaxed"
              style={{
                fontFamily: "var(--font-proza-libre), sans-serif",
                color: "rgba(34,27,22,0.42)",
              }}
            >
              Hover regions to learn how perception, language, and attention
              shape interface review.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
