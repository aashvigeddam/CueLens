"use client"

import { ShieldAlert } from "lucide-react"
import { useAnalysis } from "@/components/analysis-context"
import type { AnalysisResult, Severity } from "@/lib/analysis/types"

// ─── Severity color tokens (warm palette only) ────────────────────────────────

const SEVERITY_COLORS: Record<Severity, { badge: string; dot: string; border: string }> = {
  Critical: {
    dot: "#E85D4F",
    badge: "rgba(232,93,79,0.10)",
    border: "rgba(232,93,79,0.28)",
  },
  High: {
    dot: "#8F2D2D",
    badge: "rgba(143,45,45,0.09)",
    border: "rgba(143,45,45,0.22)",
  },
  Medium: {
    dot: "#F4B942",
    badge: "rgba(244,185,66,0.12)",
    border: "rgba(244,185,66,0.30)",
  },
  Low: {
    dot: "rgba(34,27,22,0.38)",
    badge: "rgba(34,27,22,0.05)",
    border: "rgba(34,27,22,0.12)",
  },
}

// ─── Single conflict card ─────────────────────────────────────────────────────

function ConflictCard({
  conflict,
  index,
  focused = false,
}: {
  conflict: AnalysisResult
  index: number
  focused?: boolean
}) {
  const col = SEVERITY_COLORS[conflict.severity]

  return (
    <div
      className="rounded-2xl border p-5 hover:shadow-md"
      style={{
        background: "rgba(255,253,248,0.82)",
        backdropFilter: "blur(10px) saturate(120%)",
        WebkitBackdropFilter: "blur(10px) saturate(120%)",
        // Focus strengthens the card's own border — one surface, one frame.
        borderWidth: 2,
        borderColor: focused
          ? "rgba(232,93,79,0.55)"
          : "rgba(192,86,46,0.18)",
        boxShadow: focused
          ? "inset 0 1px 0 rgba(255,255,255,0.8), 0 24px 70px rgba(34,27,22,0.2), 0 10px 30px rgba(143,45,45,0.12)"
          : "inset 0 1px 0 rgba(255,255,255,0.8), 0 4px 18px rgba(34,27,22,0.06)",
        transition:
          "border-color 180ms ease, box-shadow 180ms ease",
      }}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        {/* Number badge */}
        <span
          className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
          style={{
            background: col.dot,
            color: "#FFFDF8",
            fontFamily: "var(--font-elms), system-ui, sans-serif",
          }}
        >
          {index + 1}
        </span>

        {/* Severity pill */}
        <span
          className="self-start rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide"
          style={{
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            background: col.badge,
            borderColor: col.border,
            color: col.dot,
          }}
        >
          {conflict.severity}
        </span>
      </div>

      {/* Type label */}
      <p
        className="mt-3 text-[10px] tracking-[0.15em]"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
          color: "rgba(34,27,22,0.40)",
        }}
      >
        {conflict.type.toUpperCase()}
      </p>

      {/* Title */}
      <h3
        className="mt-1 text-sm font-semibold leading-snug"
        style={{
          fontFamily: "var(--font-coconat), Georgia, serif",
          color: "#221B16",
        }}
      >
        {conflict.title}
      </h3>

      {/* Explanation */}
      <p
        className="mt-2 text-xs leading-relaxed"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
          color: "rgba(34,27,22,0.56)",
        }}
      >
        {conflict.explanation}
      </p>

      {/* Recommendation */}
      <div
        className="mt-3 rounded-lg border px-3 py-2.5"
        style={{
          background: "rgba(244,185,66,0.06)",
          borderColor: "rgba(244,185,66,0.18)",
        }}
      >
        <p
          className="text-[11px] leading-relaxed"
          style={{
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            color: "rgba(34,27,22,0.60)",
          }}
        >
          <span style={{ color: "#F4B942", fontWeight: 600 }}>Recommendation: </span>
          {conflict.recommendation}
        </p>
      </div>

      {/* Human review tag */}
      <p
        className="mt-3 text-[10px] font-medium tracking-wide"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
          color: "#E85D4F",
        }}
      >
        Human review recommended
      </p>
    </div>
  )
}

// ─── Exported component ────────────────────────────────────────────────────────

interface ConflictCardsProps {
  focusedIndex?: number | null
  registerCardRef?: (index: number, el: HTMLDivElement | null) => void
}

export function ConflictCards({
  focusedIndex = null,
  registerCardRef,
}: ConflictCardsProps) {
  const { results, disclaimer } = useAnalysis()

  if (!results.length) return null

  return (
    <section className="px-4 pb-16 pt-10 sm:px-6">
      <div className="mx-auto max-w-6xl">

        {/* Section heading */}
        <div className="mb-6 flex flex-col gap-1">
          <p
            className="text-[11px] tracking-[0.20em]"
            style={{
              fontFamily: "var(--font-tanker), Impact, sans-serif",
              color: "rgba(34,27,22,0.42)",
            }}
          >
            HEURISTIC FLAGS
          </p>
          <h2
            className="text-2xl tracking-tight sm:text-3xl"
            style={{
              fontFamily: "var(--font-coconat), Georgia, serif",
              color: "#221B16",
            }}
          >
            Potential conflicts to review
          </h2>
          <p
            className="mt-1 max-w-2xl text-sm leading-relaxed"
            style={{
              fontFamily: "var(--font-elms), system-ui, sans-serif",
              color: "rgba(34,27,22,0.52)",
            }}
          >
            Each card is a heuristic flag, not a finding. A human reviewer should confirm,
            contextualise, or dismiss each one before acting on it.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((r, i) => {
            const focused = focusedIndex === i
            return (
              <div
                key={r.id}
                ref={(el) => registerCardRef?.(i, el)}
                className="cuelens-card-in"
                style={{
                  animationDelay: `${i * 70}ms`,
                  scrollMarginTop: 90,
                  transition: "transform 180ms ease",
                  // Spotlight: the wrapper only lifts and stacks — all visible
                  // framing (border/shadow) lives on the card surface itself.
                  // animationName (longhand, so it never conflicts with the
                  // animationDelay longhand above) drops the entrance
                  // animation and its fill so the transform applies.
                  ...(focused
                    ? {
                        animationName: "none",
                        position: "relative" as const,
                        zIndex: 40,
                        transform: "translateY(-4px) scale(1.015)",
                      }
                    : {}),
                }}
              >
                <ConflictCard conflict={r} index={i} focused={focused} />
              </div>
            )
          })}
        </div>

        {/* Mode disclaimer (Finance & Medical) */}
        {disclaimer && (
          <div
            className="mt-6 flex items-start gap-3 rounded-xl border px-5 py-4"
            style={{
              background: "rgba(143,45,45,0.04)",
              borderColor: "rgba(143,45,45,0.15)",
            }}
          >
            <ShieldAlert
              className="mt-0.5 size-4 shrink-0"
              style={{ color: "#8F2D2D" }}
              aria-hidden="true"
            />
            <p
              className="text-xs leading-relaxed"
              style={{
                fontFamily: "var(--font-elms), system-ui, sans-serif",
                color: "rgba(143,45,45,0.75)",
              }}
            >
              {disclaimer}
            </p>
          </div>
        )}

        {/* Global disclaimer */}
        <p
          className="mt-4 text-center text-xs"
          style={{
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            color: "rgba(34,27,22,0.32)",
          }}
        >
          Review output before using it. No accuracy claim is made or implied.
        </p>
      </div>
    </section>
  )
}
