"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import dynamic from "next/dynamic"
import { X } from "lucide-react"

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
  productText: string
  position: { x: number; y: number }
}

const BRAIN_REGIONS: BrainRegion[] = [
  {
    id: "prefrontal",
    name: "Prefrontal Cortex",
    shortLabel: "Attention control",
    functionText:
      "Helps hold the goal in mind, focus attention, and choose the right response.",
    productText:
      "CueLens connects this to moments where a screen asks users to ignore a misleading visual cue and follow the actual meaning.",
    position: { x: 41, y: 48 },
  },
  {
    id: "motor",
    name: "Motor Cortex",
    shortLabel: "Response selection",
    functionText:
      "Helps prepare an action, such as clicking a button or choosing the next step.",
    productText:
      "CueLens connects this to calls to action that may push users forward before they understand the full context.",
    position: { x: 47, y: 41 },
  },
  {
    id: "parietal",
    name: "Parietal Lobe",
    shortLabel: "Spatial attention",
    functionText:
      "Helps users locate information and understand what belongs together on a screen.",
    productText:
      "CueLens connects this to hidden context, separated disclosures, and layout choices that make important information easy to miss.",
    position: { x: 53, y: 42 },
  },
  {
    id: "anterior-cingulate",
    name: "Anterior Cingulate Cortex",
    shortLabel: "Conflict detection",
    functionText:
      "Helps notice when two signals compete, such as a word meaning one thing while the visual cue suggests another.",
    productText:
      "This is the closest link to Stroop interference: text, color, hierarchy, or layout sending competing messages.",
    position: { x: 49, y: 50 },
  },
  {
    id: "temporal",
    name: "Temporal Lobe / Language Area",
    shortLabel: "Word meaning",
    functionText:
      "Helps users understand words, labels, instructions, and warnings.",
    productText:
      "CueLens connects this to buttons, disclosures, financial wording, and medical wording that may be easy to misread.",
    position: { x: 44, y: 55 },
  },
  {
    id: "visual",
    name: "Visual Cortex",
    shortLabel: "Visual input",
    functionText:
      "Processes what the user sees first, including color, contrast, shape, spacing, and emphasis.",
    productText:
      "CueLens checks whether the strongest visual signal on a page matches what the user is supposed to understand.",
    position: { x: 58, y: 49 },
  },
  {
    id: "amygdala",
    name: "Amygdala",
    shortLabel: "Salience and threat",
    functionText: "Helps flag emotionally important or urgent signals.",
    productText:
      "CueLens connects this to warnings, risk cues, and urgent language that may be visually overplayed or underplayed.",
    position: { x: 51, y: 57 },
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
      data-region-point
      onClick={onSelect}
      aria-label={`Learn about ${region.name}`}
      aria-pressed={selected}
      className="group"
      style={{
        position: "absolute",
        left: `${region.position.x}%`,
        top: `${region.position.y}%`,
        transform: "translate(-50%, -50%)",
        width: 30,
        height: 30,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
        border: "none",
        padding: 0,
        margin: 0,
        cursor: "pointer",
        pointerEvents: "auto",
        zIndex: 999,
        opacity: 1,
        outlineColor: "#E85D4F",
      }}
    >
      {/* Outer translucent ring — always visible, no animation dependency */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "9999px",
          border: selected
            ? "2px solid rgba(143,45,45,0.55)"
            : "2px solid rgba(244,185,66,0.5)",
          background: selected
            ? "rgba(232,93,79,0.14)"
            : "rgba(244,185,66,0.14)",
        }}
      />
      {/* Inner solid dot — visible warm fill, no animation dependency */}
      <span
        aria-hidden="true"
        className="cuelens-point-pulse transition-transform duration-200 group-hover:scale-125 group-focus-visible:scale-125"
        style={{
          display: "block",
          width: 16,
          height: 16,
          borderRadius: "9999px",
          background: selected ? "#E85D4F" : "#F4B942",
          border: "2px solid #FFFDF8",
          opacity: 1,
        }}
      />

      {/* Tooltip — region name, shown on hover / keyboard focus */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-max max-w-[170px] -translate-x-1/2 translate-y-1 rounded-lg border px-2.5 py-1.5 text-left opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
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

// ─── Floating region card, positioned near the selected dot ────────────────────

function RegionCard({
  region,
  onClose,
  cardRef,
}: {
  region: BrainRegion
  onClose: () => void
  cardRef: React.RefObject<HTMLDivElement | null>
}) {
  const { x, y } = region.position

  // Place the card on the side of the dot with the most room, clear of the dot.
  // clamp() keeps the far edge inside the brain card even for near-center dots.
  const horizontal =
    x > 50
      ? { right: `clamp(8px, ${100 - x + 4}%, calc(100% - 286px))` }
      : { left: `clamp(8px, ${x + 4}%, calc(100% - 286px))` }
  const vertical =
    y > 50
      ? { bottom: `clamp(8px, ${100 - y + 6}%, calc(100% - 200px))` }
      : { top: `clamp(8px, ${y + 6}%, calc(100% - 200px))` }

  return (
    <div
      ref={cardRef}
      role="status"
      aria-live="polite"
      className="cuelens-card-pop"
      style={{
        position: "absolute",
        ...horizontal,
        ...vertical,
        zIndex: 1000,
        width: "min(270px, 78%)",
        pointerEvents: "auto",
        background: "rgba(255,253,248,0.96)",
        border: "1px solid rgba(244,185,66,0.4)",
        borderRadius: 14,
        boxShadow: "0 6px 28px rgba(34,27,22,0.14)",
        padding: "12px 14px",
        backdropFilter: "blur(3px)",
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close brain region card"
        style={{
          position: "absolute",
          top: 8,
          right: 8,
          width: 22,
          height: 22,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 9999,
          background: "transparent",
          border: "none",
          cursor: "pointer",
          color: "rgba(34,27,22,0.45)",
          padding: 0,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.background = "rgba(34,27,22,0.06)"
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.background = "transparent"
        }}
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>

      <p
        className="pr-6 text-[12px] font-semibold leading-snug"
        style={{
          fontFamily: "var(--font-kameron), serif",
          color: "var(--color-ink)",
        }}
      >
        {region.name}
      </p>
      <p
        className="mt-0.5 text-[10px] tracking-[0.08em]"
        style={{
          fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
          color: "var(--color-coral)",
        }}
      >
        {region.shortLabel}
      </p>
      <p
        className="mt-1.5 text-[11px] leading-relaxed"
        style={{
          fontFamily: "var(--font-proza-libre), sans-serif",
          color: "rgba(34,27,22,0.6)",
        }}
      >
        {region.functionText}
      </p>
      <p
        className="mt-1.5 text-[11px] leading-relaxed"
        style={{
          fontFamily: "var(--font-proza-libre), sans-serif",
          color: "rgba(34,27,22,0.46)",
        }}
      >
        {region.productText}
      </p>
    </div>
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
  disabled = false,
}: {
  value: number
  onChange: (v: number) => void
  disabled?: boolean
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 7,
        opacity: disabled ? 0.35 : 1,
        transition: "opacity 0.2s ease",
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
        disabled={disabled}
        aria-label="Brain size"
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: 80,
          accentColor: "#E85D4F",
          cursor: disabled ? "not-allowed" : "pointer",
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
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const selectedRegion = selectedId
    ? BRAIN_REGIONS.find((r) => r.id === selectedId) ?? null
    : null

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("webgl2") || canvas.getContext("webgl")
      setWebglOk(!!ctx)
    } catch {
      setWebglOk(false)
    }
  }, [])

  // Close floating card on ESC or click outside (region points excluded)
  useEffect(() => {
    if (!selectedId) return

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedId(null)
    }
    function onPointerDown(e: PointerEvent) {
      const target = e.target as HTMLElement
      if (cardRef.current?.contains(target)) return
      if (target.closest("[data-region-point]")) return
      setSelectedId(null)
    }

    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [selectedId])

  function handleExploreToggle() {
    setSelectedId(null)
    setExploreMode((v) => !v)
  }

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
          <SizeSlider
            value={brainScale}
            onChange={setBrainScale}
            disabled={exploreMode}
          />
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

        {/* Region hit zones — HTML overlay layer, only in explore mode */}
        {exploreMode && (
          <div
            aria-label="Brain region map"
            role="group"
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 900,
              pointerEvents: "none",
            }}
          >
            {BRAIN_REGIONS.map((region) => (
              <RegionPoint
                key={region.id}
                region={region}
                selected={region.id === selectedId}
                onSelect={() => setSelectedId(region.id)}
              />
            ))}

            {/* Floating info card near the selected dot */}
            {selectedRegion && (
              <RegionCard
                key={selectedRegion.id}
                region={selectedRegion}
                onClose={() => setSelectedId(null)}
                cardRef={cardRef}
              />
            )}
          </div>
        )}

        {/* Subtle drag hint */}
        {webglOk && (
          <p
            className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[10px] tracking-[0.12em]"
            style={{
              fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
              color: "rgba(34,27,22,0.25)",
            }}
          >
            {exploreMode ? "Click a point to learn" : "Drag to rotate"}
          </p>
        )}
      </div>

      {/* Bottom: explore button + hint box */}
      <div className="relative z-10 flex flex-col gap-3 p-5 pt-3">
        <button
          type="button"
          onClick={handleExploreToggle}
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
                Explore mode
              </p>
              <p
                className="text-[11px] leading-relaxed"
                style={{
                  fontFamily: "var(--font-proza-libre), sans-serif",
                  color: "rgba(34,27,22,0.52)",
                }}
              >
                The brain is paused for mapping. Click a glowing point to see
                what that region does and why it matters for interface review.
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
