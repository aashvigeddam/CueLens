"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Image from "next/image"
import dynamic from "next/dynamic"
import { X } from "lucide-react"
import type { BrainHotspotRegion } from "@/components/brain-3d"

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
// 3D anchor positions live with the model in brain-3d.tsx (REGION_ANCHORS);
// this file owns the copy only.

type BrainRegion = BrainHotspotRegion & {
  functionText: string
  productText: string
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
  },
  {
    id: "broca",
    name: "Broca's Area",
    shortLabel: "Language cues",
    functionText:
      "Helps users process labels, messages, and interface copy.",
    productText:
      "CueLens connects this to wording that says one thing while the visuals suggest another.",
  },
  {
    id: "parietal",
    name: "Parietal Lobe",
    shortLabel: "Spatial attention",
    functionText:
      "Helps users locate information and understand what belongs together on a screen.",
    productText:
      "CueLens connects this to hidden context, separated disclosures, and layout choices that make important information easy to miss.",
  },
  {
    id: "anterior-cingulate",
    name: "Anterior Cingulate Cortex",
    shortLabel: "Conflict detection",
    functionText:
      "Helps notice when two signals compete, such as a word meaning one thing while the visual cue suggests another.",
    productText:
      "This is the closest link to Stroop interference: text, color, hierarchy, or layout sending competing messages.",
  },
  {
    id: "hippocampus",
    name: "Hippocampus",
    shortLabel: "Pattern memory",
    functionText:
      "Supports memory for familiar patterns and learned interface expectations.",
    productText:
      "CueLens connects this to designs that break the patterns users have learned from every other interface.",
  },
  {
    id: "visual",
    name: "Visual Cortex",
    shortLabel: "Visual input",
    functionText:
      "Processes what the user sees first, including color, contrast, shape, spacing, and emphasis.",
    productText:
      "CueLens checks whether the strongest visual signal on a page matches what the user is supposed to understand.",
  },
  {
    id: "amygdala",
    name: "Amygdala",
    shortLabel: "Salience and threat",
    functionText: "Helps flag emotionally important or urgent signals.",
    productText:
      "CueLens connects this to warnings, risk cues, and urgent language that may be visually overplayed or underplayed.",
  },
]

// ─── Floating region card, positioned near the selected hotspot ────────────────

function RegionCard({
  region,
  anchor,
  onClose,
  cardRef,
}: {
  region: BrainRegion
  /** Selected hotspot position as percentages of the canvas container,
      measured from the actual rendered hotspot — not a guessed frame. */
  anchor: { x: number; y: number }
  onClose: () => void
  cardRef: React.RefObject<HTMLDivElement | null>
}) {
  const { x, y } = anchor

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
        border: "1px solid rgba(192,86,46,0.35)",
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
          fontFamily: "var(--font-coconat), Georgia, serif",
          color: "var(--color-ink)",
        }}
      >
        {region.name}
      </p>
      <p
        className="mt-0.5 text-[10px] tracking-[0.08em]"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
          color: "#C0562E",
        }}
      >
        {region.shortLabel}
      </p>
      <p
        className="mt-1.5 text-[11px] leading-relaxed"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
          color: "rgba(34,27,22,0.6)",
        }}
      >
        {region.functionText}
      </p>
      <p
        className="mt-1.5 text-[11px] leading-relaxed"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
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
          fontFamily: "var(--font-elms), system-ui, sans-serif",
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
  const [cardAnchor, setCardAnchor] = useState<{ x: number; y: number } | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const canvasWrapRef = useRef<HTMLDivElement>(null)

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

  // Hotspot click: the 3D-anchored button reports its real on-screen rect.
  // Convert to container percentages so the card opens next to the dot.
  const handleSelectRegion = useCallback((id: string, rect: DOMRect) => {
    const wrap = canvasWrapRef.current?.getBoundingClientRect()
    if (wrap && wrap.width > 0 && wrap.height > 0) {
      setCardAnchor({
        x: ((rect.left + rect.width / 2 - wrap.left) / wrap.width) * 100,
        y: ((rect.top + rect.height / 2 - wrap.top) / wrap.height) * 100,
      })
    } else {
      setCardAnchor({ x: 50, y: 50 })
    }
    setSelectedId(id)
  }, [])

  // Close floating card on ESC or click outside (region hotspots excluded)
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
            fontFamily: "var(--font-tanker), Impact, sans-serif",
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

      {/* 3D canvas — hotspots render inside the scene via drei Html */}
      <div ref={canvasWrapRef} className="relative z-10 flex-1 px-2">
        {webglOk === null ? (
          <div style={{ height: exploreMode ? 340 : 300 }} />
        ) : webglOk ? (
          <Brain3D
            isScanning={isScanning}
            exploreMode={exploreMode}
            brainScale={brainScale}
            regions={BRAIN_REGIONS}
            selectedId={selectedId}
            onSelectRegion={handleSelectRegion}
          />
        ) : (
          <Brain2DFallback />
        )}

        {/* Floating info card near the selected hotspot */}
        {exploreMode && selectedRegion && cardAnchor && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 1000,
              pointerEvents: "none",
            }}
          >
            <RegionCard
              key={selectedRegion.id}
              region={selectedRegion}
              anchor={cardAnchor}
              onClose={() => setSelectedId(null)}
              cardRef={cardRef}
            />
          </div>
        )}

        {/* Subtle drag hint */}
        {webglOk && (
          <p
            className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[10px] tracking-[0.12em]"
            style={{
              fontFamily: "var(--font-elms), system-ui, sans-serif",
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
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            borderColor: "var(--color-coral)",
            color: "var(--color-coral)",
            background: exploreMode ? "rgba(232,93,79,0.08)" : "transparent",
            transition: "background 0.2s ease",
          }}
        >
          {exploreMode ? "Exit explore" : "Explore the brain"}
        </button>

        {!exploreMode && (
          <div
            style={{
              minHeight: 66,
              background: "rgba(34,27,22,0.03)",
              borderRadius: 12,
              border: "1px solid rgba(34,27,22,0.07)",
              padding: "10px 14px",
            }}
          >
            <p
              className="text-xs leading-relaxed"
              style={{
                fontFamily: "var(--font-elms), system-ui, sans-serif",
                color: "rgba(34,27,22,0.42)",
              }}
            >
              Hover regions to learn how perception, language, and attention
              shape interface review.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
