"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useAnalysis } from "@/components/analysis-context"
import type { AnalysisResult, Severity } from "@/lib/analysis/types"

// Results: the screenshot with numbered pins on the left, the flags as a
// reading list on the right. Pins and list items point at each other.
// Coral appears only here, because only here is CueLens reporting a conflict.

const STRONG: Severity[] = ["Critical", "High"]

function Pin({
  n,
  severity,
  active,
}: {
  n: number
  severity: Severity
  active?: boolean
}) {
  return (
    <span
      className={`results-pin ${STRONG.includes(severity) ? "is-strong" : ""} ${active ? "is-active" : ""}`}
      aria-hidden="true"
    >
      {n}
    </span>
  )
}

function Finding({
  r,
  n,
  active,
  onFocus,
  itemRef,
}: {
  r: AnalysisResult
  n: number
  active: boolean
  onFocus: () => void
  itemRef: (el: HTMLLIElement | null) => void
}) {
  return (
    <li
      ref={itemRef}
      className={`finding glass ${active ? "is-active" : ""}`}
      data-finding
      onMouseEnter={onFocus}
      onFocus={onFocus}
      tabIndex={-1}
    >
      <div className="finding-meta">
        <Pin n={n} severity={r.severity} active={active} />
        <span className="finding-severity">{r.severity}</span>
        {r.confidence && <span className="finding-dim">· {r.confidence} confidence</span>}
        <span className="finding-dim finding-type">{r.type}</span>
      </div>

      <h3 className="finding-title">{r.title}</h3>

      {r.evidence && <p className="finding-evidence">{r.evidence}</p>}
      <p className="finding-text">{r.explanation}</p>

      <dl className="finding-steps">
        {r.whyItMatters && (
          <div>
            <dt>Risk</dt>
            <dd>{r.whyItMatters}</dd>
          </div>
        )}
        <div>
          <dt>Fix</dt>
          <dd>{r.recommendation}</dd>
        </div>
        {r.verify && (
          <div>
            <dt>Check</dt>
            <dd>{r.verify}</dd>
          </div>
        )}
      </dl>
    </li>
  )
}

export function AnalysisResults() {
  const { status, selectedFile, previewUrl, fileName, results, disclaimer } = useAnalysis()
  const sectionRef = useRef<HTMLElement>(null)
  const prevStatus = useRef(status)
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])
  const [active, setActive] = useState<number | null>(null)

  const isScanning = status === "scanning"
  const isDone = status === "done"

  useEffect(() => setActive(null), [results, status])

  // Scroll to results once per completed scan.
  useEffect(() => {
    const cameFromScanning = prevStatus.current === "scanning"
    prevStatus.current = status
    if (!cameFromScanning || status !== "done") return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const raf = requestAnimationFrame(() =>
      sectionRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
    )
    return () => cancelAnimationFrame(raf)
  }, [status])

  const focusFromPin = useCallback((i: number) => {
    setActive(i)
    const el = itemRefs.current[i]
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" })
    el.focus({ preventScroll: true })
  }, [])

  if (!selectedFile && status === "idle") return null

  const count = results.length
  const heading = isScanning
    ? "Reading the screen…"
    : isDone
      ? count
        ? `${count} ${count === 1 ? "flag" : "flags"} to review`
        : "No strong conflicts found"
      : "Ready to scan"

  const sub = isScanning
    ? "Checking labels, colors, hierarchy, and warnings against each other."
    : isDone
      ? count
        ? "Each flag is a lead, not a verdict. Check it against what your product intends before changing anything."
        : "CueLens found no clear clash between what this screen says and how it looks. Have a person confirm before relying on it, and try Finance or Medical mode if the screen involves money or health decisions."
      : "Pick a mode and run the scan above."

  return (
    <section
      ref={sectionRef}
      id="analysis-results"
      className="results"
      aria-busy={isScanning}
      style={{ scrollMarginTop: 24 }}
    >
      <div className="glow" aria-hidden="true" />
      <div className="results-inner">
        <header className="results-head">
          <h2 className="results-title" aria-live="polite">
            {heading}
          </h2>
          <p className="results-sub">{sub}</p>
        </header>

        <div className={`results-grid ${isDone && count ? "has-list" : ""}`}>
          <figure className="results-shot">
            <div className="results-shot-frame glass">
              {previewUrl && (
                <Image
                  src={previewUrl}
                  alt={`Uploaded screenshot${fileName ? `: ${fileName}` : ""}`}
                  width={1200}
                  height={800}
                  className="block h-auto w-full"
                  unoptimized
                />
              )}

              {isScanning && <div className="results-scanline" aria-hidden="true" />}

              {isDone &&
                results.map((r, i) => (
                  <button
                    key={r.id}
                    type="button"
                    className="results-pin-btn"
                    style={{ top: r.marker.top, left: r.marker.left }}
                    onClick={() => focusFromPin(i)}
                    onMouseEnter={() => setActive(i)}
                    aria-label={`Flag ${i + 1}: ${r.title}`}
                    aria-pressed={active === i}
                  >
                    <Pin n={i + 1} severity={r.severity} active={active === i} />
                  </button>
                ))}
            </div>
            {fileName && <figcaption className="results-caption">{fileName}</figcaption>}
          </figure>

          {isDone && count > 0 && (
            <ol className="results-list">
              {results.map((r, i) => (
                <Finding
                  key={r.id}
                  r={r}
                  n={i + 1}
                  active={active === i}
                  onFocus={() => setActive(i)}
                  itemRef={(el) => {
                    itemRefs.current[i] = el
                  }}
                />
              ))}
            </ol>
          )}
        </div>

        {isDone && (
          <p className="results-disclaimer">
            {disclaimer ? `${disclaimer} ` : ""}
            CueLens output is heuristic. No accuracy claim is made or implied.
          </p>
        )}
      </div>
    </section>
  )
}
