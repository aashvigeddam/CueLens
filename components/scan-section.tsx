"use client"

import { useRef, useState } from "react"
import { TransitionLink } from "@/components/page-transition"
import { ShieldAlert } from "lucide-react"
import { useAnalysis, type Mode } from "@/components/analysis-context"
import { MODE_LABELS } from "@/lib/analysis/types"
import { GooeyLoader } from "@/components/ui/loader-10"
import { Words } from "@/components/ui/words"

const modes: Mode[] = ["general", "finance", "medical"]

export function ScanSection() {
  const { mode, setMode, status, fileName, selectFile, runScan, error } = useAnalysis()
  const inputRef = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const isScanning = status === "scanning"

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) selectFile(file)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) selectFile(file)
  }

  return (
    <section id="scan" className="scan" aria-labelledby="scan-title">
      <div className="scan-grid">
        <div className="scan-copy rise">
          <h1 id="scan-title" className="scan-title">
            <Words text={"Try it on\nyour screen."} />
          </h1>
          <p className="scan-text">
            Upload a screenshot of a page, a form or a dashboard. CueLens marks each place where a label says
            one thing and its color or position says another, and tells you how to fix it.
          </p>
        </div>

        <div className="scan-panel rise" style={{ "--d": "240ms" } as React.CSSProperties}>
          {isScanning ? (
            <div
              className="scan-drop is-busy"
              role="status"
              aria-live="polite"
              aria-label={`Analyzing ${MODE_LABELS[mode].toLowerCase()} interface screenshot`}
            >
              <GooeyLoader primaryColor="#8364FF" secondaryColor="#F2B94B" borderColor="rgba(255,255,255,0.2)" />
              <span className="scan-drop-sub">Reading {fileName ?? "the screenshot"}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault()
                setOver(true)
              }}
              onDragLeave={() => setOver(false)}
              onDrop={handleDrop}
              className={`scan-drop${over ? " is-over" : ""}${fileName ? " has-file" : ""}`}
              aria-label={fileName ? `Replace ${fileName}` : "Upload interface screenshot"}
            >
              <svg className="scan-drop-mark" viewBox="0 0 24 22" fill="none" aria-hidden="true">
                <path d="M12 1.5 22.5 20H1.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
              <span className="scan-drop-title">{fileName ?? "Drop a screenshot here"}</span>
              <span className="scan-drop-sub">{fileName ? "Click to choose another" : "or click to choose one. PNG, JPG or WebP."}</span>
            </button>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFile}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />

          <div className="scan-row">
            <div className="scan-modes" role="radiogroup" aria-label="Review mode">
              {modes.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => setMode(m)}
                  className="scan-mode"
                  disabled={isScanning}
                >
                  {MODE_LABELS[m]}
                </button>
              ))}
            </div>

            <button type="button" onClick={runScan} disabled={!fileName || isScanning} className="scan-run">
              Run scan
            </button>
          </div>

          {error && (
            <p className="scan-error" role="alert">
              {error}
            </p>
          )}

          {mode === "medical" && (
            <p className="scan-note">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Medical mode writes draft use-error review entries only. It is not a regulatory submission tool.
            </p>
          )}

          <p className="scan-fineprint">
            Screenshots are analyzed and discarded, never stored or used for training. Leave out personal,
            confidential or payment data. <TransitionLink href="/privacy">Privacy</TransitionLink> ·{" "}
            <TransitionLink href="/terms">Terms</TransitionLink>
          </p>
        </div>
      </div>
    </section>
  )
}
