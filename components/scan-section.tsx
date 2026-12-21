"use client"

import { useRef } from "react"
import { TransitionLink } from "@/components/page-transition"
import { Upload, ImageIcon, ShieldAlert } from "lucide-react"
import { useAnalysis, type Mode } from "@/components/analysis-context"
import { MODE_LABELS } from "@/lib/analysis/types"
import { GooeyLoader } from "@/components/ui/loader-10"

const modes: Mode[] = ["general", "finance", "medical"]

export function ScanSection() {
  const { mode, setMode, status, fileName, selectFile, runScan, error } = useAnalysis()
  const inputRef = useRef<HTMLInputElement>(null)
  const isScanning = status === "scanning"

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) selectFile(file)
  }

  return (
    <section id="scan" className="scan" aria-labelledby="scan-title">
      <div className="glow" aria-hidden="true" />
      <div className="scan-grid">
        <div className="scan-copy">
          <h1 id="scan-title" className="scan-title">
            Try CueLens on your own screen.
          </h1>
          <p className="scan-text">
            Upload a screenshot of a page, form, or dashboard. CueLens pins every
            spot where the words and the visuals disagree, and tells you how to
            fix each one.
          </p>
        </div>

        {isScanning ? (
          <div
            className="scan-card glass"
            role="status"
            aria-live="polite"
            aria-label={`Analyzing ${MODE_LABELS[mode].toLowerCase()} interface screenshot`}
          >
            <div className="flex min-h-[200px] w-full items-center justify-center">
              <GooeyLoader primaryColor="#8364FF" secondaryColor="#F2B94B" borderColor="rgba(255,255,255,0.2)" />
            </div>
            <p className="scan-fineprint pb-2 text-center">Reading the screen for mixed signals…</p>
          </div>
        ) : (
          <div className="scan-card glass">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="scan-drop"
              aria-label={fileName ? `Replace ${fileName}` : "Upload interface screenshot"}
            >
              <span className="scan-drop-icon" aria-hidden="true">
                {fileName ? <ImageIcon className="size-[18px]" /> : <Upload className="size-[18px]" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="scan-drop-title">{fileName ?? "Upload a screenshot"}</span>
                <span className="scan-drop-sub">{fileName ? "Click to replace" : "PNG, JPG, or WebP"}</span>
              </span>
            </button>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
            />

            <div className="scan-row">
              <div className="scan-segment" role="radiogroup" aria-label="Review mode">
                {modes.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={mode === m}
                    onClick={() => setMode(m)}
                    className="scan-segment-item"
                  >
                    {MODE_LABELS[m]}
                  </button>
                ))}
              </div>

              <button type="button" onClick={runScan} disabled={!fileName} className="scan-run pill-primary">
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
                Medical mode writes draft use-error review entries only. It is not
                a regulatory submission tool.
              </p>
            )}

            <p className="scan-fineprint">
              Screenshots are analyzed and discarded, never stored or used for
              training. Leave out personal, confidential, or payment data.{" "}
              <TransitionLink href="/privacy">Privacy</TransitionLink> · <TransitionLink href="/terms">Terms</TransitionLink>
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
