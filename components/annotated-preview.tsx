"use client"

import Image from "next/image"
import { ScanSearch } from "lucide-react"
import { useAnalysis } from "@/components/analysis-context"

// ─── Severity dot color (warm palette, no blue/purple) ────────────────────────

function severityDot(severity: string) {
  if (severity === "Critical") return "#B5492B"
  if (severity === "High") return "#C9603F"
  if (severity === "Medium") return "#A86A52"
  return "#5A6AAE"
}

// ─── Exported component ────────────────────────────────────────────────────────

interface AnnotatedPreviewProps {
  onMarkerClick?: (index: number) => void
  focusedIndex?: number | null
}

export function AnnotatedPreview({
  onMarkerClick,
  focusedIndex = null,
}: AnnotatedPreviewProps) {
  const { status, previewUrl, fileName, results } = useAnalysis()

  const isScanning = status === "scanning"
  const isDone = status === "done"

  return (
    <section className="px-4 pb-0 pt-12 sm:px-6">
      <div className="mx-auto max-w-6xl">

        {/* Section label */}
        <p
          className="text-[11px] tracking-[0.20em]"
          style={{
            fontFamily: "var(--font-slab), Georgia, serif",
            color: "rgba(15,36,140,0.42)",
          }}
        >
          {isScanning ? "SCANNING" : isDone ? "SIGNAL MAP" : "SCREENSHOT PREVIEW"}
        </p>

        <h2
          key={status}
          className="cuelens-status-in mt-2 text-2xl tracking-tight sm:text-3xl"
          style={{
            fontFamily: "var(--font-spartan), system-ui, sans-serif",
            color: "#0F248C",
          }}
        >
          {isScanning
            ? "Reviewing for potential conflicts…"
            : isDone
            ? results.length > 0
              ? `${results.length} heuristic flag${results.length !== 1 ? "s" : ""} found`
              : "No strong cognitive conflicts found"
            : "Ready to scan"}
        </h2>

        {/* Screenshot card */}
        <div
          className="relative mt-6 overflow-hidden rounded-2xl border"
          style={{
            background: "rgba(250,251,255,0.85)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            borderColor: "rgba(102,123,227,0.14)",
            boxShadow: "0 4px 32px rgba(15,36,140,0.07), inset 0 1px 0 rgba(255,255,255,0.8)",
          }}
        >
          {/* Fake browser chrome */}
          <div
            className="flex items-center gap-1.5 border-b px-4 py-3"
            style={{ borderColor: "rgba(15,36,140,0.07)", background: "#F2F4FF" }}
          >
            {["rgba(15,36,140,0.18)", "rgba(15,36,140,0.18)", "rgba(15,36,140,0.18)"].map((c, i) => (
              <span
                key={i}
                className="size-2.5 rounded-full"
                style={{ background: c }}
              />
            ))}
            <span
              className="ml-3 flex h-5 flex-1 max-w-xs items-center rounded px-2 text-[10px]"
              style={{
                background: "rgba(15,36,140,0.05)",
                color: "rgba(15,36,140,0.35)",
                fontFamily: "var(--font-elms), system-ui, sans-serif",
              }}
            >
              {fileName ?? "screenshot.png"}
            </span>
            {isDone && (
              <span
                className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px]"
                style={{
                  background: "rgba(227,131,102,0.12)",
                  color: "#B5492B",
                  fontFamily: "var(--font-elms), system-ui, sans-serif",
                  letterSpacing: "0.12em",
                }}
              >
                <ScanSearch className="size-3" aria-hidden="true" />
                {results.length > 0 ? `${results.length} flags` : "clean scan"}
              </span>
            )}
          </div>

          {/* Screenshot + overlays */}
          <div className="relative overflow-hidden" style={{ minHeight: 280 }}>
            {previewUrl ? (
              <Image
                src={previewUrl}
                alt={`Uploaded screenshot: ${fileName}`}
                width={1200}
                height={800}
                className="block h-auto w-full object-contain"
                style={{ maxHeight: 480 }}
                unoptimized
              />
            ) : (
              // Placeholder skeleton when no file yet
              <div
                className="flex items-center justify-center"
                style={{ height: 280, background: "rgba(15,36,140,0.025)" }}
              >
                <p
                  className="text-sm"
                  style={{
                    fontFamily: "var(--font-elms), system-ui, sans-serif",
                    color: "rgba(15,36,140,0.30)",
                  }}
                >
                  Upload a screenshot to begin
                </p>
              </div>
            )}

            {/* ── Amber laser sweep during scanning ── */}
            {isScanning && previewUrl && (
              <>
                {/* Repeating scan line */}
                <div
                  aria-hidden="true"
                  className="cuelens-scanline pointer-events-none absolute inset-x-0"
                  style={{
                    top: 0,
                    height: "28%",
                    background:
                      "linear-gradient(180deg, transparent 0%, rgba(102,123,227,0.06) 30%, rgba(102,123,227,0.22) 50%, rgba(102,123,227,0.28) 65%, rgba(102,123,227,0.08) 80%, transparent 100%)",
                    filter: "blur(2px)",
                  }}
                />
                {/* Bright leading edge */}
                <div
                  aria-hidden="true"
                  className="cuelens-scanline pointer-events-none absolute inset-x-0"
                  style={{
                    top: 0,
                    height: "3px",
                    background:
                      "linear-gradient(90deg, transparent 0%, #667BE3 20%, #DDE3FA 50%, #667BE3 80%, transparent 100%)",
                    boxShadow: "0 0 12px 3px rgba(102,123,227,0.45)",
                    animationDelay: "0s",
                  }}
                />
                {/* Subtle amber tint over whole image */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: "rgba(102,123,227,0.04)",
                  }}
                />
                {/* Scanning text overlay */}
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center py-3"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(250,251,255,0.92) 0%, transparent 100%)",
                  }}
                >
                  <p
                    className="text-xs tracking-wide"
                    style={{
                      fontFamily: "var(--font-elms), system-ui, sans-serif",
                      color: "rgba(15,36,140,0.55)",
                    }}
                  >
                    Scanning for potential semantic-visual conflicts…
                  </p>
                </div>
              </>
            )}

            {/* ── Numbered markers after scan ── */}
            {isDone &&
              results.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  data-issue-marker
                  onClick={() => onMarkerClick?.(i)}
                  aria-label={`View finding ${i + 1}: ${r.title}`}
                  aria-pressed={focusedIndex === i}
                  className="absolute cuelens-fade-in transition-transform duration-150 hover:scale-110"
                  style={{
                    top: r.marker.top,
                    left: r.marker.left,
                    animationDelay: `${i * 80}ms`,
                    background: "transparent",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                  }}
                >
                  <span
                    className="flex size-7 items-center justify-center rounded-full text-[11px] font-semibold"
                    style={{
                      background: severityDot(r.severity),
                      color: "#FAFBFF",
                      boxShadow:
                        focusedIndex === i
                          ? `0 0 0 3px rgba(227,131,102,0.6), 0 2px 10px ${severityDot(r.severity)}55`
                          : `0 0 0 3px rgba(250,251,255,0.85), 0 2px 10px ${severityDot(r.severity)}55`,
                      fontFamily: "var(--font-elms), system-ui, sans-serif",
                    }}
                  >
                    {i + 1}
                  </span>
                </button>
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}
