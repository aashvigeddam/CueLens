"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import dynamic from "next/dynamic"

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

// ─── Brain region data (educational metaphor — approximate, not anatomical) ────

type BrainRegion = {
  id: string
  name: string
  shortLabel: string
  functionText: string
  cueLensTie: string
  position: { x: number; y: number }
}

const BRAIN_REGIONS: BrainRegion[] = [
  {
    id: "prefrontal",
    name: "Prefrontal Cortex",
    shortLabel: "Attention control",
    functionText:
      "Helps hold the goal in mind, focus attention, and choose the right response.",
    cueLensTie:
      "CueLens connects this to moments where a screen asks users to override a misleading visual cue and follow the actual meaning.",
    position: { x: 63, y: 38 },
  },
  {
    id: "anterior-cingulate",
    name: "Anterior Cingulate Cortex",
    shortLabel: "Conflict detection",
    functionText:
      "Helps detect when two signals compete, such as a word meaning one thing while the visual cue suggests another.",
    cueLensTie:
      "This is the closest cognitive link to Stroop interference: noticing when text, color, hierarchy, or layout send competing messages.",
    position: { x: 52, y: 47 },
  },
  {
    id: "visual",
    name: "Visual Cortex",
    shortLabel: "Visual input",
    functionText:
      "Processes what the user sees first, including color, contrast, shape, spacing, and visual emphasis.",
    cueLensTie:
      "CueLens uses this idea when it checks whether the strongest visual signal on a page matches the message the user is supposed to understand.",
    position: { x: 34, y: 48 },
  },
  {
    id: "temporal",
    name: "Temporal Lobe",
    shortLabel: "Word meaning",
    functionText:
      "Supports language understanding and helps attach meaning to words, labels, and instructions.",
    cueLensTie:
      "CueLens connects this to labels, warnings, button text, and medical or financial wording that may be easy to misread.",
    position: { x: 42, y: 62 },
  },
  {
    id: "parietal",
    name: "Parietal Lobe",
    shortLabel: "Spatial attention",
    functionText:
      "Helps users locate information, compare regions of a screen, and understand what belongs together.",
    cueLensTie:
      "CueLens connects this to layout problems, hidden context, weak disclosures, and information that appears visually separated from the action it affects.",
    position: { x: 48, y: 34 },
  },
  {
    id: "motor",
    name: "Motor Cortex",
    shortLabel: "Response selection",
    functionText:
      "Supports choosing and preparing an action, such as clicking a button or ignoring a misleading cue.",
    cueLensTie:
      "CueLens connects this to calls to action that may push users toward the wrong next step before they understand the full context.",
    position: { x: 57, y: 30 },
  },
]

// ─── Region point button with tooltip ──────────────────────────────────────────

function RegionPoint({
  region,
  selected,
  onSelect,
}: {
  region: BrainRegion
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Learn about ${region.name}`}
      aria-pressed={selected}
      className="group pointer-events-auto absolute flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        left: `${region.position.x}%`,
        top: `${region.position.y}%`,
        transform: "translate(-50%, -50%)",
        width: 24,
        height: 24,
        background: "transparent",
        border: "none",
        padding: 0,
        cursor: "pointer",
        outlineColor: "var(--color-coral)",
      }}
    >
      {/* Glowing dot + outer ring */}
      <span
        aria-hidden="true"
        className={`cuelens-point-pulse block rounded-full transition-transform duration-200 group-hover:scale-125 group-focus-visible:scale-125`}
        style={{
          width: selected ? 12 : 9,
          height: selected ? 12 : 9,
          background: selected ? "var(--color-coral)" : "var(--color-amber)",
          border: "2px solid rgba(255,253,248,0.9)",
          boxShadow: selected
            ? "0 0 8px 2px rgba(232,93,79,0.4)"
            : "0 0 6px 1px rgba(244,185,66,0.35)",
          transition: "width 0.2s ease, height 0.2s ease, background 0.2s ease, transform 0.2s ease",
        }}
      />

      {/* Tooltip — shown on hover / keyboard focus */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-max max-w-[160px] -translate-x-1/2 translate-y-1 rounded-lg border px-2.5 py-1.5 text-left opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
        style={{
          background: "rgba(255,253,248,0.97)",
          borderColor: "rgba(34,27,22,0.12)",
          boxShadow: "0 2px 12px rgba(34,27,22,0.12)",
          zIndex: 30,
        }}
      >
        <span
          className="block text-[11px] font-semibold leading-tight"
          style={{
            fontFamily: "var(--font-kameron), serif",
            color: "var(--color-ink)",
          }}
        >
          {region.name}
        </span>
        <span
          className="block text-[10px] leading-tight"
          style={{
            fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
            color: "var(--color-coral)",
            letterSpacing: "0.06em",
          }}
        >
          {region.shortLabel}
        </span>
      </span>
    </button>
  )
}

// ─── Scale constants ───────────────────────────────────────────────────────────

const SCALE_MIN = 0.35
const SCALE_MAX = 0.85
const SCALE_DEFAULT = 0.48

// ─── Compact slider ────────────────────────────────────────────────────────────

function SizeSlider({
  value,
  onChange,
}: {
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 7,
      }}
    >
      <span
        style={{
          fontSize: 9,
          fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
          color: "rgba(34,27,22,0.38)",
          letterSpacing: "0.1em",
          userSelect: "none",
        }}
      >
        SIZE
      </span>
      <input
        type="range"
        min={SCALE_MIN}
        max={SCALE_MAX}
        step={0.01}
        value={value}
        aria-label="Brain size"
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: 80,
          accentColor: "#E85D4F",
          cursor: "pointer",
          height: 3,
        }}
      />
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
  const [selectedId, setSelectedId] = useState("anterior-cingulate")

  const selectedRegion =
    BRAIN_REGIONS.find((r) => r.id === selectedId) ?? BRAIN_REGIONS[1]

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

      {/* Label row: label left, slider right */}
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
          <SizeSlider value={brainScale} onChange={setBrainScale} />
        )}
      </div>

      {/* 3D canvas — no wheel handler */}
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

        {/* Region points — HTML overlay, educational metaphor (not anatomical) */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          aria-label="Brain region map"
          role="group"
        >
          {BRAIN_REGIONS.map((region) => (
            <RegionPoint
              key={region.id}
              region={region}
              selected={region.id === selectedId}
              onSelect={() => setSelectedId(region.id)}
            />
          ))}
        </div>

        {/* Subtle drag hint */}
        {webglOk && (
          <p
            className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[10px] tracking-[0.12em]"
            style={{
              fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
              color: "rgba(34,27,22,0.25)",
            }}
          >
            Drag to rotate · Tap a point to learn
          </p>
        )}
      </div>

      {/* Bottom: explore button + selected-region detail panel */}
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

        {/* Selected region detail panel */}
        <div
          style={{
            minHeight: 132,
            background: "rgba(34,27,22,0.03)",
            borderRadius: 12,
            border: "1px solid rgba(34,27,22,0.07)",
            padding: "12px 14px",
          }}
          aria-live="polite"
        >
          <div key={selectedRegion.id} className="cuelens-status-in">
            <div className="flex items-baseline gap-2">
              <p
                className="text-[12px] font-semibold tracking-wide"
                style={{
                  fontFamily: "var(--font-kameron), serif",
                  color: "var(--color-ink)",
                }}
              >
                {selectedRegion.name}
              </p>
              <p
                className="text-[10px] tracking-[0.08em]"
                style={{
                  fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
                  color: "var(--color-coral)",
                }}
              >
                {selectedRegion.shortLabel}
              </p>
            </div>
            <p
              className="mt-1.5 text-[11px] leading-relaxed"
              style={{
                fontFamily: "var(--font-proza-libre), sans-serif",
                color: "rgba(34,27,22,0.58)",
              }}
            >
              {selectedRegion.functionText}
            </p>
            <p
              className="mt-1.5 text-[11px] leading-relaxed"
              style={{
                fontFamily: "var(--font-proza-libre), sans-serif",
                color: "rgba(34,27,22,0.46)",
              }}
            >
              {selectedRegion.cueLensTie}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
