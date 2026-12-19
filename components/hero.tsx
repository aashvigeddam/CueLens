"use client"

import { useRef } from "react"
import Link from "next/link"
import { Upload, ImageIcon, ShieldAlert } from "lucide-react"
import { useAnalysis, type Mode } from "@/components/analysis-context"
import { MODE_LABELS } from "@/lib/analysis/types"
import { GooeyLoader } from "@/components/ui/loader-10"
import { StroopTest } from "@/components/stroop-test"

const modes: Mode[] = ["general", "finance", "medical"]

function ScanningCard({ mode }: { mode: Mode }) {
  return (
    <div
      className="hero-card"
      role="status"
      aria-live="polite"
      aria-label={`Analyzing ${MODE_LABELS[mode].toLowerCase()} interface screenshot`}
    >
      <div className="flex min-h-[220px] w-full items-center justify-center">
        <GooeyLoader primaryColor="#0F248C" secondaryColor="#667BE3" borderColor="#DDE3FA" />
      </div>
      <p className="hero-fineprint pb-2 text-center">Reading the screen for mixed signals…</p>
    </div>
  )
}

export function Hero() {
  const { mode, setMode, status, fileName, selectFile, runScan, error } = useAnalysis()
  const inputRef = useRef<HTMLInputElement>(null)
  const isScanning = status === "scanning"

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) selectFile(file)
  }

  return (
    <section id="run" className="hero">
      <div className="hero-grid">
        <div className="hero-copy">
          <h1 className="hero-title">
            Find the places where your UI sends mixed signals.
          </h1>
          <p className="hero-lede">
            CueLens reads a screenshot and flags the spots where a label, a
            color, or a layout says one thing while the rest of the screen says
            another.
          </p>

          {isScanning ? (
            <ScanningCard mode={mode} />
          ) : (
            <div className="hero-card">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="hero-drop"
                aria-label={fileName ? `Replace ${fileName}` : "Upload interface screenshot"}
              >
                <span className="hero-drop-icon" aria-hidden="true">
                  {fileName ? <ImageIcon className="size-[18px]" /> : <Upload className="size-[18px]" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="hero-drop-title">{fileName ?? "Upload a screenshot"}</span>
                  <span className="hero-drop-sub">
                    {fileName ? "Click to replace" : "PNG, JPG, or WebP"}
                  </span>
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

              <div className="hero-row">
                <div className="hero-segment" role="radiogroup" aria-label="Review mode">
                  {modes.map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={mode === m}
                      onClick={() => setMode(m)}
                      className="hero-segment-item"
                    >
                      {MODE_LABELS[m]}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={runScan}
                  disabled={!fileName}
                  className="hero-run"
                >
                  Run scan
                </button>
              </div>

              {error && (
                <p className="hero-error" role="alert">
                  {error}
                </p>
              )}

              {mode === "medical" && (
                <p className="hero-note">
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  Medical mode writes draft use-error review entries only. It is
                  not a regulatory submission tool.
                </p>
              )}

              <p className="hero-fineprint">
                Screenshots are analyzed and discarded, never stored or used for
                training. Leave out personal, confidential, or payment data.{" "}
                <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
              </p>
            </div>
          )}
        </div>

        <StroopTest />
      </div>
    </section>
  )
}
