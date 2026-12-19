"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Upload, ImageIcon, ShieldAlert, Menu, X } from "lucide-react"
import { useAnalysis, type Mode } from "@/components/analysis-context"
import { MODE_LABELS } from "@/lib/analysis/types"
import { GooeyLoader } from "@/components/ui/loader-10"
import { LogoMark } from "@/components/ui/logo-mark"
import { StroopTest } from "@/components/stroop-test"

const modes: Mode[] = ["general", "finance", "medical"]
const NAV = [
  { label: "Scan", href: "#run" },
  { label: "Try the test", href: "#stroop" },
  { label: "Brain map", href: "#brain" },
]

function ScanningCard({ mode }: { mode: Mode }) {
  return (
    <div
      className="hero-card liquid-glass"
      role="status"
      aria-live="polite"
      aria-label={`Analyzing ${MODE_LABELS[mode].toLowerCase()} interface screenshot`}
    >
      <div className="flex min-h-[200px] w-full items-center justify-center">
        <GooeyLoader primaryColor="#FAFBFF" secondaryColor="#9AABF7" borderColor="rgba(250,251,255,0.3)" />
      </div>
      <p className="hero-fineprint pb-2 text-center">Reading the screen for mixed signals…</p>
    </div>
  )
}

function BackgroundVideo() {
  const ref = useRef<HTMLVideoElement>(null)

  // Respect reduced motion: hold on the first frame instead of looping.
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      if (mq.matches) v.pause()
      else v.play().catch(() => {})
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  return (
    <>
      <video
        ref={ref}
        className="hero-video"
        src="/hero/brain-head.mp4"
        poster="/hero/brain-head-poster.jpg"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
      />
      <div className="hero-scrim" aria-hidden="true" />
    </>
  )
}

export function Hero() {
  const { mode, setMode, status, fileName, selectFile, runScan, error } = useAnalysis()
  const inputRef = useRef<HTMLInputElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const isScanning = status === "scanning"

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) selectFile(file)
  }

  return (
    <section id="run" className="hero">
      <BackgroundVideo />

      <nav className="hero-nav" aria-label="Primary">
        <a href="#run" className="flex items-center gap-2.5" aria-label="CueLens home">
          <LogoMark className="size-9" />
          <span className="hero-wordmark">CueLens</span>
        </a>

        <div className="liquid-glass hero-nav-pill">
          {NAV.map((l) => (
            <a key={l.label} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>

        <span className="hidden md:block md:w-[140px]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="liquid-glass hero-menu-btn"
        >
          <Menu className={`hero-menu-icon ${menuOpen ? "rotate-90 scale-0 opacity-0" : ""}`} />
          <X className={`hero-menu-icon ${menuOpen ? "" : "-rotate-90 scale-0 opacity-0"}`} />
        </button>
      </nav>

      <div className={`hero-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="hero-menu-links">
          {NAV.map((l) => (
            <a
              key={l.label}
              href={l.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>

      <div className={`hero-body ${menuOpen ? "menu-open" : ""}`}>
        <div className="hero-copy">
          <h1 className="hero-title">
            Find where your UI
            <br />
            sends mixed signals.
          </h1>
          <p className="hero-lede">
            CueLens reads a screenshot and flags the spots where a label, a
            color, or a layout says one thing while the rest of the screen says
            another.
          </p>

          {isScanning ? (
            <ScanningCard mode={mode} />
          ) : (
            <div className="hero-card liquid-glass">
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

                <button type="button" onClick={runScan} disabled={!fileName} className="hero-run">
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

        <div id="stroop" className="hero-stroop">
          <StroopTest />
        </div>
      </div>
    </section>
  )
}
