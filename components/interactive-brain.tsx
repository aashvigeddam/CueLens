"use client"

import { useState, useRef, useCallback } from "react"
import Image from "next/image"

// ─── Region data ───────────────────────────────────────────────────────────────

interface Region {
  id: string
  label: string
  functions: string
  relevance: string
  // position as % of the container (left, top, w, h)
  left: string
  top: string
  w: string
  h: string
}

const REGIONS: Region[] = [
  {
    id: "prefrontal",
    label: "Prefrontal Cortex",
    functions: "Planning, decision-making, impulse control.",
    relevance: "High-stakes actions, response inhibition, choice conflict.",
    left: "5%",
    top: "8%",
    w: "26%",
    h: "28%",
  },
  {
    id: "parietal",
    label: "Parietal Lobe",
    functions: "Attention, spatial processing, sensory integration.",
    relevance: "Visual attention, spatial grouping, interface layout cues.",
    left: "38%",
    top: "6%",
    w: "28%",
    h: "28%",
  },
  {
    id: "occipital",
    label: "Occipital Lobe",
    functions: "Visual processing.",
    relevance: "Color cues, salience, visual pattern recognition.",
    left: "68%",
    top: "12%",
    w: "26%",
    h: "28%",
  },
  {
    id: "temporal",
    label: "Temporal Lobe",
    functions: "Language, semantic processing, memory.",
    relevance: "Wording, label meaning, semantic interpretation.",
    left: "12%",
    top: "52%",
    w: "34%",
    h: "30%",
  },
  {
    id: "amygdala",
    label: "Amygdala",
    functions: "Emotional salience, threat attention.",
    relevance: "Warning states, urgency, emotionally charged signals.",
    left: "40%",
    top: "56%",
    w: "20%",
    h: "22%",
  },
  {
    id: "hippocampus",
    label: "Hippocampus",
    functions: "Memory, contextual association.",
    relevance: "Learned conventions, interface familiarity, recognition.",
    left: "60%",
    top: "54%",
    w: "24%",
    h: "24%",
  },
]

// ─── Component ─────────────────────────────────────────────────────────────────

interface InteractiveBrainProps {
  isScanning?: boolean
}

export function InteractiveBrain({ isScanning = false }: InteractiveBrainProps) {
  const [exploreMode, setExploreMode] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const cardRef = useRef<HTMLDivElement>(null)

  const activeRegion = REGIONS.find((r) => r.id === hoveredId) ?? null

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) / (rect.width / 2)
    const dy = (e.clientY - cy) / (rect.height / 2)
    setTilt({ x: dy * -6, y: dx * 6 })
  }, [])

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 })
    setHoveredId(null)
  }, [])

  return (
    <div
      ref={cardRef}
      className="relative flex h-full min-h-[480px] flex-col overflow-hidden rounded-2xl border lg:min-h-[560px]"
      style={{
        background: exploreMode
          ? "linear-gradient(160deg, #FFFDF8 60%, rgba(255,216,184,0.18) 100%)"
          : "var(--color-bone)",
        borderColor: "rgba(34,27,22,0.08)",
        boxShadow:
          "0 2px 24px rgba(34,27,22,0.06), inset 0 1px 0 rgba(255,255,255,0.85)",
        transition: "background 0.4s ease",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(340px 240px at 55% 48%, rgba(255,216,184,0.22), transparent 70%), " +
            "radial-gradient(220px 180px at 72% 28%, rgba(244,185,66,0.09), transparent 70%)",
        }}
      />

      {/* Scanning coral sweep */}
      {isScanning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, rgba(232,93,79,0.07) 50%, transparent 100%)",
            animation: "cuelens-scanline 2.2s ease-in-out infinite",
          }}
        />
      )}

      {/* Label */}
      <p
        className="relative z-10 p-5 pb-0 text-[10px] tracking-[0.22em]"
        style={{
          fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
          color: "var(--color-coral)",
        }}
      >
        INTERACTIVE COGNITION MAP
      </p>

      {/* Brain image with 2.5D tilt */}
      <div
        className="relative z-10 mx-auto mt-3 flex flex-1 items-center justify-center px-4"
        style={{
          perspective: "800px",
          width: "100%",
        }}
      >
        <div
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transformStyle: "preserve-3d",
            animation: isScanning ? "none" : "cuelens-drift 6s ease-in-out infinite",
            width: exploreMode ? "92%" : "84%",
            transition: `width 0.4s ease, transform ${tilt.x === 0 && tilt.y === 0 ? "0.6s" : "0.08s"} ease`,
            position: "relative",
          }}
        >
          {/* Apricot glow behind brain */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "-12%",
              borderRadius: "50%",
              background:
                "radial-gradient(ellipse at 50% 55%, rgba(255,216,184,0.55), transparent 68%)",
              filter: "blur(18px)",
              zIndex: 0,
            }}
          />

          {/* Brain image */}
          <div style={{ position: "relative", zIndex: 1 }}>
            <Image
              src="/cuelens-brain.webp"
              alt="Side-view anatomical brain illustration showing cortical regions used in CueLens cognitive UI review"
              width={480}
              height={380}
              className="h-auto w-full object-contain"
              style={{ display: "block" }}
              priority
            />

            {/* Hotspot overlay — positioned over image */}
            <div
              aria-hidden={!exploreMode}
              className="absolute inset-0"
              style={{ pointerEvents: exploreMode ? "auto" : "none" }}
            >
              {REGIONS.map((region, i) => {
                const isHovered = hoveredId === region.id
                const scanPulse = isScanning && !exploreMode
                return (
                  <button
                    key={region.id}
                    type="button"
                    aria-label={`Explore ${region.label}`}
                    tabIndex={exploreMode ? 0 : -1}
                    onMouseEnter={() => setHoveredId(region.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(region.id)}
                    onBlur={() => setHoveredId(null)}
                    style={{
                      position: "absolute",
                      left: region.left,
                      top: region.top,
                      width: region.w,
                      height: region.h,
                      borderRadius: "50%",
                      border: "none",
                      cursor: "crosshair",
                      background: "transparent",
                      outline: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {/* Focus ring */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full"
                      style={{
                        boxShadow: isHovered
                          ? "0 0 0 2px rgba(232,93,79,0.6)"
                          : "none",
                        transition: "box-shadow 0.15s ease",
                      }}
                    />

                    {/* Dot */}
                    <span
                      aria-hidden="true"
                      style={{
                        display: "block",
                        width: isHovered ? 14 : exploreMode ? 9 : scanPulse ? 7 : 0,
                        height: isHovered ? 14 : exploreMode ? 9 : scanPulse ? 7 : 0,
                        borderRadius: "50%",
                        background: isHovered ? "#E85D4F" : "#F4B942",
                        opacity: exploreMode || scanPulse ? 1 : 0,
                        transition: "width 0.2s ease, height 0.2s ease, opacity 0.2s ease",
                        animation: scanPulse
                          ? `cuelens-cell 2s ease-in-out ${i * 0.28}s infinite`
                          : isHovered
                          ? "cuelens-cell 1.4s ease-in-out infinite"
                          : "none",
                        boxShadow: isHovered
                          ? "0 0 0 6px rgba(232,93,79,0.18), 0 0 12px rgba(232,93,79,0.35)"
                          : "0 0 0 4px rgba(244,185,66,0.15)",
                      }}
                    />

                    {/* Label pill — visible on hover */}
                    {isHovered && (
                      <span
                        aria-hidden="true"
                        style={{
                          position: "absolute",
                          top: "calc(50% - 28px)",
                          left: "50%",
                          transform: "translateX(-50%)",
                          background: "rgba(255,253,248,0.96)",
                          border: "1px solid rgba(232,93,79,0.25)",
                          borderRadius: 20,
                          padding: "3px 10px",
                          fontSize: 10,
                          fontFamily: "var(--font-alegreya-sans-sc), sans-serif",
                          color: "#E85D4F",
                          letterSpacing: "0.12em",
                          whiteSpace: "nowrap",
                          boxShadow: "0 2px 8px rgba(34,27,22,0.08)",
                          pointerEvents: "none",
                        }}
                      >
                        {region.label.toUpperCase()}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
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
            minHeight: 72,
            background: "rgba(34,27,22,0.03)",
            borderRadius: 12,
            border: "1px solid rgba(34,27,22,0.07)",
            padding: "10px 14px",
            transition: "all 0.2s ease",
          }}
        >
          {activeRegion ? (
            <>
              <p
                className="text-[11px] font-semibold tracking-wide"
                style={{
                  fontFamily: "var(--font-kameron), serif",
                  color: "var(--color-ink)",
                  marginBottom: 4,
                }}
              >
                {activeRegion.label}
              </p>
              <p
                className="text-[11px] leading-relaxed"
                style={{
                  fontFamily: "var(--font-proza-libre), sans-serif",
                  color: "rgba(34,27,22,0.55)",
                  marginBottom: 3,
                }}
              >
                <span style={{ color: "var(--color-ink)", fontWeight: 500 }}>Functions: </span>
                {activeRegion.functions}
              </p>
              <p
                className="text-[11px] leading-relaxed"
                style={{
                  fontFamily: "var(--font-proza-libre), sans-serif",
                  color: "rgba(34,27,22,0.55)",
                }}
              >
                <span style={{ color: "var(--color-coral)", fontWeight: 500 }}>CueLens: </span>
                {activeRegion.relevance}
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
              {exploreMode
                ? "Hover a region to explore how perception, language, and attention shape interface review."
                : "Hover regions to learn how perception, language, and attention shape interface review."}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
