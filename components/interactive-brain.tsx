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
  functionText: string
  productText: string
  position: { x: number; y: number }
}

const BRAIN_REGIONS: BrainRegion[] = [
  {
    id: "prefrontal",
    name: "Prefrontal Cortex",
    functionText:
      "Executive control, decision-making, and resolving competing inputs.",
    productText:
      "This is where UI conflicts land. When color says “safe” but label says “warning,” the prefrontal cortex burns cycles arbitrating. Our auditor catches those conflicts before your users pay the cognitive tax.",
    position: { x: 41, y: 48 },
  },
  {
    id: "anterior-cingulate",
    name: "Anterior Cingulate Cortex",
    functionText:
      "The brain's built-in conflict detector — flags mismatches between expectation and input.",
    productText:
      "This region is literally doing what our tool does. The difference: it fires after the damage is in front of a real user. We catch it in design.",
    position: { x: 49, y: 50 },
  },
  {
    id: "visual",
    name: "Visual Cortex (Occipital Lobe)",
    functionText:
      "First processor of color, shape, contrast, and motion.",
    productText:
      "Bad semantic-visual pairings hit here before conscious thought. A red “Confirm” button fails at this level — not at logic level. That's why heuristic reviews miss it.",
    position: { x: 58, y: 49 },
  },
  {
    id: "parietal",
    name: "Parietal Lobe",
    functionText:
      "Spatial attention and directing where the eye goes next.",
    productText:
      "Competing visual elements force constant attention reallocation. Every unresolved conflict in your UI is a hidden tax on this region across every user session.",
    position: { x: 50, y: 40 },
  },
  {
    id: "amygdala",
    name: "Amygdala",
    functionText:
      "Emotional threat response — frustration, distrust, and anxiety live here.",
    productText:
      "Users don't consciously decide your product feels untrustworthy. Their amygdala does, in milliseconds, from a color mismatch or a confusing icon. We surface those triggers.",
    position: { x: 50, y: 57 },
  },
  {
    id: "hippocampus",
    name: "Hippocampus",
    functionText:
      "Pattern memory and learned interface expectations.",
    productText:
      "Users arrive with a mental model built from every interface they've used. Violating those patterns creates friction that's neurological, not just preference. Our taxonomy classifies exactly which patterns your UI breaks.",
    position: { x: 55, y: 55 },
  },
  {
    id: "broca",
    name: "Broca's Area",
    functionText:
      "Language comprehension — reads labels, messages, and UI copy.",
    productText:
      "Semantic-visual conflicts are fundamentally a language problem: what something looks like says one thing; what it's labeled says another. This is the region that catches the contradiction — and the one our auditor was built around.",
    position: { x: 44, y: 54 },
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
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)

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

  // Close panel on ESC or click outside (region points excluded)
  useEffect(() => {
    if (!selectedId) return

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedId(null)
    }
    function onPointerDown(e: PointerEvent) {
      const target = e.target as HTMLElement
      if (panelRef.current?.contains(target)) return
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
    setExploreMode((v) => {
      if (v) setSelectedId(null) // leaving explore mode closes the panel
      return !v
    })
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

      {/* TEMP DIAGNOSTIC BADGE — proves explore state toggles in the mounted
          component. Remove once dots are confirmed visible locally. */}
      {exploreMode && (
        <div
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            zIndex: 999,
            pointerEvents: "none",
            background: "#F4B942",
            color: "#221B16",
            fontSize: 11,
            fontWeight: 600,
            padding: "4px 10px",
            borderRadius: 999,
            fontFamily: "var(--font-proza-libre), sans-serif",
          }}
        >
          Brain map active: 7 points
        </div>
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
            {exploreMode ? "Hover a point · Click to learn" : "Drag to rotate"}
          </p>
        )}
      </div>

      {/* Bottom: explore button + info / region detail panel */}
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
          ref={panelRef}
          style={{
            minHeight: 132,
            background: "rgba(34,27,22,0.03)",
            borderRadius: 12,
            border: "1px solid rgba(34,27,22,0.07)",
            padding: "12px 14px",
          }}
          aria-live="polite"
        >
          {selectedRegion ? (
            <div key={selectedRegion.id} className="cuelens-status-in relative">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close region details"
                className="absolute right-0 top-0 flex size-5 items-center justify-center rounded-full transition-colors hover:bg-[rgba(34,27,22,0.06)]"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "rgba(34,27,22,0.4)",
                  padding: 0,
                }}
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
              <p
                className="pr-7 text-[12px] font-semibold tracking-wide"
                style={{
                  fontFamily: "var(--font-kameron), serif",
                  color: "var(--color-ink)",
                }}
              >
                {selectedRegion.name}
              </p>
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
                {selectedRegion.productText}
              </p>
            </div>
          ) : exploreMode ? (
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
                Hover a glowing point to see the region name, then click it to
                learn what that region does and why it matters for interface
                review.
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
