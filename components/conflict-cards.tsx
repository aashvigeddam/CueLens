"use client"

import { ShieldAlert } from "lucide-react"
import { useAnalysis } from "@/components/analysis-context"
import type { AnalysisResult, Severity } from "@/lib/analysis/types"

// ─── Severity colors: coral family = a CueLens flag, darker = more severe ────────────────────────────────

const SEVERITY_COLORS: Record<Severity, { badge: string; dot: string; border: string }> = {
  Critical: {
    dot: "#B5492B",
    badge: "rgba(181,73,43,0.10)",
    border: "rgba(181,73,43,0.30)",
  },
  High: {
    dot: "#C9603F",
    badge: "rgba(227,131,102,0.12)",
    border: "rgba(227,131,102,0.34)",
  },
  Medium: {
    dot: "#A86A52",
    badge: "rgba(227,131,102,0.08)",
    border: "rgba(227,131,102,0.22)",
  },
  Low: {
    dot: "rgba(15,36,140,0.62)",
    badge: "rgba(15,36,140,0.05)",
    border: "rgba(15,36,140,0.14)",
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
      className={
        "result-card-glass rounded-2xl p-5" +
        (focused ? " result-card-glass-focused" : "")
      }
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        {/* Number badge */}
        <span
          className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
          style={{
            background: col.dot,
            color: "#FAFBFF",
            fontFamily: "var(--font-elms), system-ui, sans-serif",
          }}
        >
          {index + 1}
        </span>

        {/* Severity pill + subtle confidence note */}
        <span className="flex flex-col items-end gap-1">
          <span
            className="self-end rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide"
            style={{
              fontFamily: "var(--font-elms), system-ui, sans-serif",
              background: col.badge,
              borderColor: col.border,
              color: col.dot,
            }}
          >
            {conflict.severity}
          </span>
          {conflict.confidence && (
            <span
              className="text-[9px] tracking-wide"
              style={{
                fontFamily: "var(--font-elms), system-ui, sans-serif",
                color: "rgba(15,36,140,0.38)",
              }}
            >
              {conflict.confidence.charAt(0).toUpperCase() + conflict.confidence.slice(1)}{" "}
              confidence
            </span>
          )}
        </span>
      </div>

      {/* Type label */}
      <p
        className="mt-3 text-[10px] tracking-[0.15em]"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
          color: "rgba(15,36,140,0.40)",
        }}
      >
        {conflict.type.toUpperCase()}
      </p>

      {/* Title */}
      <h3
        className="mt-1 text-sm font-semibold leading-snug"
        style={{
          fontFamily: "var(--font-spartan), system-ui, sans-serif",
          color: "#0F248C",
        }}
      >
        {conflict.title}
      </h3>

      {/* Observed evidence — only when the finding carries it */}
      {conflict.evidence && (
        <p
          className="mt-2 text-xs leading-relaxed"
          style={{
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            color: "rgba(15,36,140,0.56)",
          }}
        >
          <span style={{ color: "#B5492B", fontWeight: 600 }}>Observed evidence: </span>
          {conflict.evidence}
        </p>
      )}

      {/* Explanation */}
      <p
        className="mt-2 text-xs leading-relaxed"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
          color: "rgba(15,36,140,0.56)",
        }}
      >
        {conflict.explanation}
      </p>

      {/* Why this matters — one-sentence harm summary */}
      {conflict.whyItMatters && (
        <p
          className="mt-2 text-xs leading-relaxed"
          style={{
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            color: "rgba(15,36,140,0.66)",
          }}
        >
          <span style={{ color: "#0F248C", fontWeight: 600 }}>Why this matters: </span>
          {conflict.whyItMatters}
        </p>
      )}

      {/* Recommendation */}
      <div className="recommendation-box mt-3 rounded-lg border px-3 py-2.5">
        <p
          className="text-[11px] leading-relaxed"
          style={{
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            color: "rgba(15,36,140,0.60)",
          }}
        >
          <span style={{ color: "#0F248C", fontWeight: 600 }}>Recommendation: </span>
          {conflict.recommendation}
        </p>
      </div>

      {/* Verify before acting — short human check */}
      {conflict.verify && (
        <p
          className="mt-2.5 text-[11px] leading-relaxed"
          style={{
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            color: "rgba(15,36,140,0.52)",
          }}
        >
          <span style={{ color: "rgba(15,36,140,0.62)", fontWeight: 600 }}>
            Verify before acting:{" "}
          </span>
          {conflict.verify}
        </p>
      )}

      {/* Human review tag */}
      <p
        className="mt-3 text-[10px] font-medium tracking-wide"
        style={{
          fontFamily: "var(--font-elms), system-ui, sans-serif",
          color: "rgba(15,36,140,0.7)",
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
      <div className="results-glass-field mx-auto max-w-6xl">

        {/* Section heading */}
        <div className="mb-6 flex flex-col gap-1">
          <p
            className="text-[11px] tracking-[0.20em]"
            style={{
              fontFamily: "var(--font-slab), Georgia, serif",
              color: "rgba(15,36,140,0.42)",
            }}
          >
            HEURISTIC FLAGS
          </p>
          <h2
            className="text-2xl tracking-tight sm:text-3xl"
            style={{
              fontFamily: "var(--font-spartan), system-ui, sans-serif",
              color: "#0F248C",
            }}
          >
            Potential conflicts to review
          </h2>
          <p
            className="mt-1 max-w-2xl text-sm leading-relaxed"
            style={{
              fontFamily: "var(--font-elms), system-ui, sans-serif",
              color: "rgba(15,36,140,0.52)",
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
              background: "rgba(15,36,140,0.04)",
              borderColor: "rgba(15,36,140,0.15)",
            }}
          >
            <ShieldAlert
              className="mt-0.5 size-4 shrink-0"
              style={{ color: "#0F248C" }}
              aria-hidden="true"
            />
            <p
              className="text-xs leading-relaxed"
              style={{
                fontFamily: "var(--font-elms), system-ui, sans-serif",
                color: "rgba(15,36,140,0.75)",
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
            color: "rgba(15,36,140,0.32)",
          }}
        >
          Review output before using it. No accuracy claim is made or implied.
        </p>
      </div>
    </section>
  )
}
